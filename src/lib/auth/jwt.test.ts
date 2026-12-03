import test from "node:test";
import assert from "node:assert/strict";
import { signSessionToken, verifySessionToken } from "./jwt";

const SECRET = "x".repeat(32);
process.env.JWT_SECRET = SECRET;

test("round-trips a session token", async () => {
  const token = await signSessionToken("user_123", "OWNER");
  assert.deepEqual(await verifySessionToken(token), { userId: "user_123", role: "OWNER", epoch: 0 });
});

test("rejects missing, garbage, and tampered tokens", async () => {
  assert.equal(await verifySessionToken(undefined), null);
  assert.equal(await verifySessionToken("garbage"), null);
  const token = await signSessionToken("user_123", "OWNER");
  assert.equal(await verifySessionToken(`${token.slice(0, -2)}xx`), null);
});

test("rejects a token signed with another secret", async () => {
  const token = await signSessionToken("user_123", "OWNER");
  process.env.JWT_SECRET = "y".repeat(32);
  try {
    assert.equal(await verifySessionToken(token), null);
  } finally {
    process.env.JWT_SECRET = SECRET;
  }
});
