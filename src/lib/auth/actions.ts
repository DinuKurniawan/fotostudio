"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/crypto";
import { createSession, destroySession } from "@/lib/auth/session";
import { createChallenge, verifyChallenge } from "@/lib/auth/captcha";
import { signTwoFactorToken, verifyTwoFactorToken } from "@/lib/auth/jwt";
import { hashRecoveryCode, verifyTotp } from "@/lib/auth/totp";
import { unseal } from "@/lib/auth/seal";
import { safeNextPath } from "@/lib/auth/redirect";
import { nextFailureState } from "@/lib/auth/lockout";
import { verifyTurnstile } from "@/lib/turnstile";
import { clientKeyFromHeaders, rateLimit } from "@/lib/rate-limit";
import { LOGIN_CAPTCHA_AFTER } from "@/lib/auth/policy";
import {
  getSecuritySettings,
  getSessionEpoch,
  recordLoginEvent,
  saveSecuritySettings,
} from "@/lib/settings-store";
import type { UserRole } from "@/generated/prisma/enums";

const TRIES_COOKIE = "lc_login_tries";
const GENERIC_ERROR = "Email atau kata sandi salah.";
const SERVER_ERROR = "Gagal memproses masuk. Coba lagi beberapa saat.";
const TOO_MANY = "Terlalu banyak percobaan masuk. Coba lagi dalam beberapa menit.";
const CAPTCHA_ERROR = "Verifikasi keamanan gagal atau kedaluwarsa. Ulangi verifikasi.";

export type LoginState = {
  error?: string;
  /** Field to mark invalid and focus, when the message concerns one. */
  errorField?: "email" | "password" | "otp" | "captcha";
  /** True when the form must show the captcha question. */
  challenge?: { question: string; token: string };
  /** Password accepted; the form must ask for a TOTP or recovery code. */
  twoFactor?: { token: string; email: string };
};

type LoginResult = LoginState & { destination?: string };
type AttemptMeta = { ip: string; userAgent: string };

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

function turnstileEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY);
}

function ipOf(headerList: { get(name: string): string | null }): string {
  const realIp = headerList.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 64);
  return (headerList.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "").slice(0, 64);
}

function metaOf(headerList: { get(name: string): string | null }): AttemptMeta {
  return {
    ip: ipOf(headerList),
    userAgent: (headerList.get("user-agent") ?? "").slice(0, 400),
  };
}

function lockMessage(until: Date): string {
  const minutes = Math.max(1, Math.ceil((until.getTime() - Date.now()) / 60_000));
  return `Akun terkunci sementara. Coba lagi dalam ${minutes} menit.`;
}

/** The security check only exists once the failure cookie crosses the
 *  threshold. Turnstile when configured, the signed arithmetic challenge
 *  otherwise. */
async function captchaOk(input: {
  tries: number;
  challengeToken: string;
  answer: string;
  turnstileToken: string;
  hostname?: string;
}): Promise<boolean> {
  if (input.tries < LOGIN_CAPTCHA_AFTER) return true;
  if (turnstileEnabled()) return verifyTurnstile(input.turnstileToken, input.hostname);
  return verifyChallenge(input.challengeToken, input.answer);
}

async function registerFailure(
  user: { id: string; failedLogins: number; lockedUntil: Date | null },
  meta: AttemptMeta,
): Promise<void> {
  const next = nextFailureState(user);
  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLogins: next.failedLogins,
      lockedUntil: next.lockedUntil,
    },
  });
  await recordLoginEvent(user.id, {
    at: new Date().toISOString(),
    ip: meta.ip,
    userAgent: meta.userAgent,
    ok: false,
  });
}

async function finishLogin(
  userId: string,
  role: UserRole,
  remember: boolean,
  meta: AttemptMeta,
): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await recordLoginEvent(userId, {
    at: new Date().toISOString(),
    ip: meta.ip,
    userAgent: meta.userAgent,
    ok: true,
  });
  await setTries(0);
  await createSession(userId, role, await getSessionEpoch(userId), { remember });
}

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const next = safeNextPath(formData.get("next")?.toString());
  let result: LoginResult;
  try {
    result = await submitLogin(formData, next);
  } catch (cause) {
    console.error("Login action failed:", cause instanceof Error ? cause.name : "unknown");
    return { error: SERVER_ERROR };
  }
  // Outside the try: redirect() works by throwing.
  if (result.destination) redirect(result.destination);
  return result;
}

async function submitLogin(formData: FormData, next: string): Promise<LoginResult> {
  const twoFactorToken = String(formData.get("twoFactorToken") ?? "");
  if (twoFactorToken) return submitTwoFactor(formData, next, twoFactorToken);

  const headerList = await headers();
  if (!(await rateLimit(`login:${clientKeyFromHeaders(headerList)}`, 20, 900))) {
    return { error: TOO_MANY };
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const answer = String(formData.get("jawaban") ?? "");
  const challengeToken = String(formData.get("challengeToken") ?? "");
  const turnstileToken = String(formData.get("turnstileToken") ?? "");
  const remember = String(formData.get("remember") ?? "") !== "0";
  const hostname = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? undefined;
  const meta = metaOf(headerList);

  const cookieStore = await cookies();
  const tries = parseTries(cookieStore.get(TRIES_COOKIE)?.value);

  if (!(await captchaOk({ tries, challengeToken, answer, turnstileToken, hostname }))) {
    return { error: CAPTCHA_ERROR, errorField: "captcha", challenge: await createChallenge() };
  }

  if (!email || !password) {
    return {
      error: "Email dan kata sandi wajib diisi.",
      errorField: !email ? "email" : "password",
    };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Same error for unknown, inactive, and wrong password: no account enumeration.
  if (!user || !user.isActive) return failedAttempt(tries);

  const valid = await verifyPassword(password, user.passwordHash);

  if (!valid) {
    await registerFailure(user, meta);
    return failedAttempt(tries);
  }

  // Only a correct password may learn that the account is locked, so probing
  // emails with wrong passwords never reveals account existence.
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return { error: lockMessage(user.lockedUntil) };
  }

  const security = await getSecuritySettings(user.id);
  if (security.totpEnabledAt && security.totpSecret) {
    await setTries(0);
    return { twoFactor: { token: await signTwoFactorToken(user.id), email: user.email } };
  }

  await finishLogin(user.id, user.role, remember, meta);
  return { destination: next };
}

/** Second step: the signed token proves the password passed this session. */
async function submitTwoFactor(
  formData: FormData,
  next: string,
  token: string,
): Promise<LoginResult> {
  const headerList = await headers();
  if (!(await rateLimit(`login:${clientKeyFromHeaders(headerList)}`, 20, 900))) {
    return { error: TOO_MANY };
  }

  const otp = String(formData.get("otp") ?? "");
  const challengeToken = String(formData.get("challengeToken") ?? "");
  const answer = String(formData.get("jawaban") ?? "");
  const turnstileToken = String(formData.get("turnstileToken") ?? "");
  const email = String(formData.get("twoFactorEmail") ?? "").slice(0, 160);
  const remember = String(formData.get("remember") ?? "") !== "0";
  const hostname = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? undefined;
  const meta = metaOf(headerList);

  const cookieStore = await cookies();
  const tries = parseTries(cookieStore.get(TRIES_COOKIE)?.value);
  const failed = async (message: string): Promise<LoginResult> => ({
    ...(await failedAttempt(tries, message)),
    twoFactor: { token, email },
  });

  if (!(await captchaOk({ tries, challengeToken, answer, turnstileToken, hostname }))) {
    return {
      error: CAPTCHA_ERROR,
      errorField: "captcha",
      challenge: await createChallenge(),
      twoFactor: { token, email },
    };
  }

  const userId = await verifyTwoFactorToken(token);
  if (!userId) {
    return {
      error: "Sesi verifikasi kedaluwarsa. Masukkan email dan kata sandi lagi.",
      errorField: "password",
    };
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.isActive) return failed("Kode verifikasi salah.");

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
    await registerFailure(user, meta);
    return failed("Kode verifikasi salah.");
  }

  // A correct code on a locked account still has to wait, but wrong codes
  // never disclose the lock state.
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return { error: lockMessage(user.lockedUntil), twoFactor: { token, email: user.email } };
  }

  if (recoveryHash) {
    await saveSecuritySettings(user.id, {
      ...security,
      recoveryHashes: security.recoveryHashes.filter((hash) => hash !== recoveryHash),
    });
  }

  await finishLogin(user.id, user.role, remember, meta);
  return { destination: next };
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
