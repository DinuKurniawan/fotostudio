"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/crypto";
import { createSession, destroySession } from "@/lib/auth/session";
import { createChallenge, verifyChallenge } from "@/lib/auth/captcha";

const MAX_FAILURES = 5;
const LOCK_MS = 15 * 60 * 1000;
const CAPTCHA_AFTER = 3;
const TRIES_COOKIE = "lc_login_tries";
const GENERIC_ERROR = "Email atau kata sandi salah.";

export type LoginState = {
  error?: string;
  /** True when the form must show the captcha question. */
  challenge?: { question: string; token: string };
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
  if (next < CAPTCHA_AFTER) return { error: message };
  const { question, token } = await createChallenge();
  return { error: message, challenge: { question, token } };
}

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const answer = String(formData.get("jawaban") ?? "");
  const challengeToken = String(formData.get("challengeToken") ?? "");

  if (!email || !password) return { error: "Email dan kata sandi wajib diisi." };

  const cookieStore = await cookies();
  const tries = parseTries(cookieStore.get(TRIES_COOKIE)?.value);

  if (tries >= CAPTCHA_AFTER) {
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
    const locked = failures >= MAX_FAILURES;
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLogins: locked ? 0 : failures,
        lockedUntil: locked ? new Date(Date.now() + LOCK_MS) : null,
      },
    });
    if (locked) return { error: "Akun terkunci 15 menit karena 5 percobaan gagal." };
    return failedAttempt(tries);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { failedLogins: 0, lockedUntil: null, lastLoginAt: new Date() },
  });
  await setTries(0);
  await createSession(user.id, user.role);
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/login");
}
