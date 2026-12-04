import "server-only";

import { randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { signSessionToken, verifySessionToken } from "@/lib/auth/jwt";
import { SESSION_COOKIE, SESSION_TTL_MS } from "@/lib/auth/policy";
import { addDevice, getSessionEpoch, verifyDevice } from "@/lib/settings-store";
import { describeDevice } from "@/lib/auth/device";
import { notifyStudio } from "@/lib/notify";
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
  options: { sid?: string; remember?: boolean } = {},
): Promise<void> {
  const remember = options.remember !== false;
  const sid = options.sid ?? randomBytes(16).toString("hex");
  let isNewDevice = false;
  let device: DeviceSession | undefined;
  if (!options.sid) {
    device = await requestDevice(sid);
    isNewDevice = await addDevice(userId, device);
  }
  const token = await signSessionToken(userId, role, epoch, sid, remember ? "7d" : "12h");
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // Session cookie without "Ingat saya": it ends when the browser closes.
    ...(remember ? { expires: new Date(Date.now() + SESSION_TTL_MS) } : {}),
  });

  // Best-effort security alert. The device list already stores the same IP/UA.
  if (isNewDevice && device) {
    const client = describeDevice(device.userAgent);
    await notifyStudio(
      `Login baru ke dashboard: ${client.browser} di ${client.os}${device.ip ? `, IP ${device.ip}` : ""}.`,
    );
  }
}

export async function destroySession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

/** Secure check: verifies the JWT signature, then re-reads the user from the DB
 *  so deactivation and role changes take effect without waiting for expiry. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  // Session validation parses the JWT against the current clock, so it must run
  // per request; otherwise Next's partial prerender rejects `new Date()` inside
  // jose with blocking-prerender-current-time.
  await connection();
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
  await connection();
  const cookieStore = await cookies();
  const claims = await verifySessionToken(cookieStore.get(SESSION_COOKIE)?.value);
  return claims?.sid ?? null;
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    // The proxy records the blocked URL so a login can return to the deep link.
    const headerList = await headers();
    const target = headerList.get("x-pathname");
    redirect(target ? `/login?next=${encodeURIComponent(target)}` : "/login");
  }
  return user;
}

export async function requireRole(...roles: UserRole[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/dashboard");
  return user;
}
