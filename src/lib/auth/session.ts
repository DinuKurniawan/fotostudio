import "server-only";

import { randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { signSessionToken, verifySessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/auth/policy";
import { addDevice, getSessionEpoch, verifyDevice } from "@/lib/settings-store";
import type { DeviceSession } from "@/lib/settings";
import type { UserRole } from "@/generated/prisma/enums";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
};

async function requestDevice(id: string): Promise<DeviceSession> {
  const headerList = await headers();
  const forwarded = (headerList.get("x-forwarded-for") ?? "").split(",")[0]?.trim();
  const ip = forwarded || headerList.get("x-real-ip") || "";
  const now = new Date().toISOString();
  return {
    id,
    userAgent: (headerList.get("user-agent") ?? "").slice(0, 400),
    ip: ip.slice(0, 64),
    createdAt: now,
    lastSeenAt: now,
  };
}

/** Registers the browser in the device list and writes the token. Pass the
 *  existing `sid` when re-issuing after a revocation so this browser keeps its
 *  row instead of appearing twice. */
export async function createSession(
  userId: string,
  role: UserRole,
  epoch: number,
  options: { sid?: string } = {},
): Promise<void> {
  const sid = options.sid ?? randomBytes(16).toString("hex");
  if (!options.sid) await addDevice(userId, await requestDevice(sid));
  const token = await signSessionToken(userId, role, epoch, sid);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(Date.now() + SESSION_TTL_MS),
  });
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Secure check: verifies the JWT signature, then re-reads the user from the DB
 *  so deactivation and role changes take effect without waiting for expiry. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const cookieStore = await cookies();
  const claims = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  if (!claims) return null;

  const user = await prisma.user.findUnique({
    where: { id: claims.userId },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  if (!user?.isActive) return null;
  if (claims.epoch !== (await getSessionEpoch(user.id))) return null;
  if (claims.sid && !(await verifyDevice(user.id, claims.sid))) return null;
  return { id: user.id, name: user.name, email: user.email, role: user.role };
});

/** The current token's device id, or null for tokens issued before the device
 *  list existed. */
export const getSessionId = cache(async (): Promise<string | null> => {
  const cookieStore = await cookies();
  const claims = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  return claims?.sid ?? null;
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}
