import test from "node:test";
import assert from "node:assert/strict";
import { contactSchema, waSchema } from "./validation";

const base = {
  nama: "Sari",
  email: "sari@example.com",
  subjek: "Sesi keluarga",
  pesan: "Saya ingin bertanya soal jadwal sesi keluarga bulan depan.",
  honeypot: "",
  turnstileToken: "",
};

test("accepts a complete contact submission", () => {
  assert.equal(contactSchema.safeParse(base).success, true);
});

test("trims surrounding whitespace from text fields", () => {
  const parsed = contactSchema.parse({ ...base, nama: "  Sari  ", subjek: "  Sesi keluarga  " });
  assert.equal(parsed.nama, "Sari");
  assert.equal(parsed.subjek, "Sesi keluarga");
});

test("rejects an overlong email with an Indonesian message", () => {
  const result = contactSchema.safeParse({ ...base, email: `${"a".repeat(150)}@example.com` });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Email maksimal 160 karakter.");
});

test("rejects an overlong name", () => {
  const result = contactSchema.safeParse({ ...base, nama: "a".repeat(81) });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Nama maksimal 80 karakter.");
});

test("rejects an overlong subject", () => {
  const result = contactSchema.safeParse({ ...base, subjek: "a".repeat(121) });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Subjek maksimal 120 karakter.");
});

test("rejects an overlong message", () => {
  const result = contactSchema.safeParse({ ...base, pesan: "a".repeat(2001) });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Pesan maksimal 2.000 karakter.");
});

test("rejects an oversized verification token", () => {
  const result = contactSchema.safeParse({ ...base, turnstileToken: "x".repeat(4097) });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Token verifikasi tidak valid.");
});

test("keeps the original email-format message", () => {
  const result = contactSchema.safeParse({ ...base, email: "not-an-email" });
  assert.equal(result.success, false);
  if (!result.success) assert.equal(result.error.issues[0]?.message, "Format email tidak valid.");
});

test("normalises common WhatsApp spellings before storing them", () => {
  assert.equal(waSchema.parse("0812-3456-7890"), "6281234567890");
  assert.equal(waSchema.parse("+62 812 3456 7890"), "6281234567890");
  assert.equal(waSchema.parse("6281234567890"), "6281234567890");
});

test("rejects a WhatsApp number that is not an Indonesian mobile", () => {
  assert.equal(waSchema.safeParse("021-555-1234").success, false);
  assert.equal(waSchema.safeParse("0812").success, false);
});
