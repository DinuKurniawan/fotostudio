"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/crypto";
import { createSession, destroySession } from "@/lib/auth/session";
import { createChallenge, verifyChallenge } from "@/lib/auth/captcha";
import { signTwoFactorToken, verifyTwoFactorToken } from "@/lib/auth/jwt";
import { hashRecoveryCode, verifyTotp } from "@/lib/auth/totp";
import { unseal } from "@/lib/auth/seal";
import {
  LOGIN_CAPTCHA_AFTER,
  LOGIN_LOCK_MS,
  LOGIN_MAX_FAILURES,
} from "@/lib/auth/policy";
import {
  getSecuritySettings,
  getSessionEpoch,
  saveSecuritySettings,
} from "@/lib/settings-store";

const TRIES_COOKIE = "lc_login_tries";
const GENERIC_ERROR = "Email atau kata sandi salah.";

export type LoginState = {
  error?: string;
  /** True when the form must show the captcha question. */
  challenge?: { question: string; token: string };
  /** Password accepted; the form must ask for a TOTP or recovery code. */
  twoFactor?: { token: string };
};

function parseTries(raw: string | undefined): number {
  const value = Number(raw);
  return Number.isInteger(value) && value > 0 ? Math.min(value, 20) : 0;
}

async function setTries(next: number): Promise<void> {
  const cookieStore = await cookies();
  if (next <= 0) {
    cookieStore.delete(TRIES_COOKIE);
    return;
  }
  cookieStore.set(TRIES_COOKIE, String(next), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/login",
    maxAge: 60 * 60,
  });
}

/** One failed attempt: bumps the captcha counter and hands back the challenge
 *  when the threshold is crossed. */
async function failedAttempt(tries: number, message = GENERIC_ERROR): Promise<LoginState> {
  const next = tries + 1;
  await setTries(next);
  if (next < LOGIN_CAPTCHA_AFTER) return { error: message };
  const { question, token } = await createChallenge();
  return { error: message, challenge: { question, token } };
}

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const answer = String(formData.get("jawaban") ?? "");
  const challengeToken = String(formData.get("challengeToken") ?? "");
  const twoFactorToken = String(formData.get("twoFactorToken") ?? "");
  const otp = String(formData.get("otp") ?? "");

  if (twoFactorToken) return completeTwoFactor(twoFactorToken, otp, challengeToken, answer);

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };

  const cookieStore = await cookies();
  const tries = parseTries(cookieStore.get(TRIES_COOKIE)?.value);

  if (tries >= LOGIN_CAPTCHA_AFTER) {
    const ok = await verifyChallenge(challengeToken, answer);
    if (!ok) {
      const { question, token } = await createChallenge();
      return {
        error: "Jawaban captcha salah.",
        challenge: { question, token },
      };
    }
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Same error for unknown, inactive, and wrong password: no account enumeration.
  if (!user || !user.isActive) return failedAttempt(tries);

  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutes = Math.max(1, Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000));
    return { error: `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.` };
  }

  const valid = await verifyPassword(password, user.passwordHash);

  if (!valid) {
    const failures = user.failedLogins + 1;
    const locked = failures >= LOGIN_MAX_FAILURES;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins: locked ? 0 : failures,
        lockedUntil: locked ? new Date(Date.now() + LOGIN_LOCK_MS) : null,
      },
    });
    if (locked) return { error: "Akun terkunci 15 menit karena 5 percobaan gagal." };
    return failedAttempt(tries);
  }

  const security = await getSecuritySettings(user.id);
  if (security.totpEnabledAt && security.totpSecret) {
    await setTries(0);
    return { twoFactor: { token: await signTwoFactorToken(user.id) } };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await setTries(0);
  await createSession(user.id, user.role, await getSessionEpoch(user.id));
  redirect("/dashboard");
}

/** Second step: the signed token proves the password passed this session. */
async function completeTwoFactor(
  token: string,
  otp: string,
  challengeToken: string,
  answer: string,
): Promise<LoginState> {
  const cookieStore = await cookies();
  const tries = parseTries(cookieStore.get(TRIES_COOKIE)?.value);
  const failed = async (message: string): Promise<LoginState> => ({
    ...(await failedAttempt(tries, message)),
    twoFactor: { token },
  });

  if (tries >= LOGIN_CAPTCHA_AFTER) {
    const ok = await verifyChallenge(challengeToken, answer);
    if (!ok) {
      const { question, token: fresh } = await createChallenge();
      return {
        error: "Jawaban captcha salah.",
        challenge: { question, token: fresh },
        twoFactor: { token },
      };
    }
  }

  const userId = await verifyTwoFactorToken(token);
  if (!userId) {
    return { error: "Verifikasi kedaluwarsa. Masuk ulang dengan kata sandi." };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.isActive) return failed("Kode verifikasi salah.");

  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutes = Math.max(1, Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000));
    return { error: `Terlalu banyak percobaan. Coba lagi dalam ${minutes} menit.` };
  }

  const security = await getSecuritySettings(user.id);
  const secret = unseal(security.totpSecret);
  let recoveryHash: string | null = null;
  let valid = verifyTotp(secret, otp);

  if (!valid && security.recoveryHashes.length > 0) {
    const hash = hashRecoveryCode(otp);
    if (security.recoveryHashes.includes(hash)) {
      valid = true;
      recoveryHash = hash;
    }
  }
  if (!valid) {
    // TOTP is only 6 digits; a wrong code counts toward the same lockout as a
    // wrong password, or the second step could be brute-forced indefinitely.
    const failures = user.failedLogins + 1;
    const locked = failures >= LOGIN_MAX_FAILURES;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins: locked ? 0 : failures,
        lockedUntil: locked ? new Date(Date.now() + LOGIN_LOCK_MS) : null,
      },
    });
    if (locked) return { error: "Akun terkunci 15 menit karena 5 percobaan gagal." };
    return failed("Kode verifikasi salah.");
  }

  if (recoveryHash) {
    await saveSecuritySettings(user.id, {
      ...security,
      recoveryHashes: security.recoveryHashes.filter((hash) => hash !== recoveryHash),
    });
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await setTries(0);
  await createSession(user.id, user.role, await getSessionEpoch(user.id));
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
