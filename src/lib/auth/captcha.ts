import "server-only";
import { randomInt } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";

// ponytail: arithmetic human check, signed so the client can't pick the answer.
// A speed bump, not bot-proof — swap for Turnstile once its keys are provisioned.
const ISSUER = "lenscraft-login";

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters");
  }
  return new TextEncoder().encode(secret);
}

export type Challenge = { question: string; token: string };

export async function createChallenge(): Promise<Challenge> {
  const a = randomInt(2, 10);
  const b = randomInt(2, 10);
  const token = await new SignJWT({ a, b })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuer(ISSUER)
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getSecret());
  return { question: `Berapa ${a} + ${b}?`, token };
}

export async function verifyChallenge(token: unknown, answer: unknown): Promise<boolean> {
  if (typeof token !== "string" || typeof answer !== "string") return false;
  const given = Number(answer.trim());
  if (!Number.isFinite(given)) return false;

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      algorithms: ["HS256"],
      issuer: ISSUER,
    });
    return given === Number(payload.a) + Number(payload.b);
  } catch {
    return false;
  }
}
