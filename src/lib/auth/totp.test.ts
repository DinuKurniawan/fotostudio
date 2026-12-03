import test from "node:test";
import assert from "node:assert/strict";
import {
  base32Decode,
  base32Encode,
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  totpCode,
  totpUri,
  verifyTotp,
} from "./totp";
import { seal, unseal } from "./seal";

process.env.JWT_SECRET = "x".repeat(32);

// RFC 6238 SHA-1 vector: ASCII "12345678901234567890", T = 59s.
const RFC_SECRET = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";

test("base32 round-trips and matches the RFC secret", () => {
  const bytes = Buffer.from("12345678901234567890");
  assert.equal(base32Encode(bytes), RFC_SECRET);
  assert.deepEqual(base32Decode(RFC_SECRET), bytes);
});

test("TOTP matches the RFC 6238 vector", () => {
  assert.equal(totpCode(RFC_SECRET, 59_000), "287082");
  assert.ok(verifyTotp(RFC_SECRET, "287082", 59_000));
  assert.ok(verifyTotp(RFC_SECRET, "287082", 59_000 + 30_000));
  assert.equal(verifyTotp(RFC_SECRET, "287082", 59_000 + 120_000), false);
  assert.equal(verifyTotp(RFC_SECRET, "000000", 59_000), false);
});

test("generated secrets are base32 and usable", () => {
  const secret = generateTotpSecret();
  assert.match(secret, /^[A-Z2-7]{32}$/);
  const code = totpCode(secret, 1_700_000_000_000);
  assert.ok(verifyTotp(secret, code, 1_700_000_000_000));
});

test("otpauth URI carries the secret and issuer", () => {
  const uri = totpUri("ABC234", "owner@lenscraft.local", "Lenscraft Photography");
  assert.match(uri, /^otpauth:\/\/totp\/Lenscraft%20Photography:owner%40lenscraft\.local\?/);
  assert.match(uri, /secret=ABC234/);
  assert.match(uri, /issuer=Lenscraft\+Photography/);
});

test("recovery codes are one-way and case-insensitive", () => {
  const [code] = generateRecoveryCodes(1);
  assert.match(code, /^[A-F0-9]{8}-[A-F0-9]{8}$/);
  assert.equal(hashRecoveryCode(code.toLowerCase()), hashRecoveryCode(code.replace("-", " ")));
  assert.notEqual(hashRecoveryCode(code), code);
});

test("sealed secret round-trips and rejects tampering", () => {
  const sealed = seal("JBSWY3DPEHPK3PXP");
  assert.notEqual(sealed, "JBSWY3DPEHPK3PXP");
  assert.equal(unseal(sealed), "JBSWY3DPEHPK3PXP");
  assert.equal(unseal(sealed.slice(0, -2) + "xx"), "");
  assert.equal(unseal("garbage"), "");
});
