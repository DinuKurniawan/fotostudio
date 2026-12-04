import { jwtVerify, SignJWT } from "jose";
import type { UserRole } from "@/generated/prisma/enums";

// Kept free of DB imports: the proxy verifies the token without touching Prisma.
const ISSUER = "lenscraft";

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export type SessionClaims = {
  userId: string;
  role: UserRole;
  /** Session generation; bumped when the user revokes other devices. */
  epoch: number;
  /** Device row id in the session list; absent on tokens issued before it. */
  sid?: string;
};

export async function signSessionToken(
  userId: string,
  role: UserRole,
  epoch = 0,
  sid?: string,
  ttl = "7d",
): Promise<string> {
  return new SignJWT({ role, epoch, ...(sid ? { sid } : {}) })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime(ttl)
    .sign(getSecret());
}

export async function verifySessionToken(token: string | undefined): Promise<SessionClaims | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
    });
    if (!payload.sub || typeof payload.role !== "string") return null;
    const epoch =
      typeof payload.epoch === "number" && Number.isInteger(payload.epoch) && payload.epoch >= 0
        ? payload.epoch
        : 0;
    const sid = typeof payload.sid === "string" && /^[a-f0-9]{32}$/.test(payload.sid) ? payload.sid : undefined;
    return { userId: payload.sub, role: payload.role as UserRole, epoch, ...(sid ? { sid } : {}) };
  } catch {
    return null;
  }
}

/** Short-lived proof that the password step succeeded, used between the two
 *  login submissions. It can only complete a login, nothing else. */
export async function signTwoFactorToken(userId: string): Promise<string> {
  return new SignJWT({ purpose: "2fa" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSecret());
}

export async function verifyTwoFactorToken(token: string): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"], issuer: ISSUER });
    if (payload.purpose !== "2fa" || !payload.sub) return null;
    return payload.sub;
  } catch {
    return null;
  }
}
