import test from "node:test";
import assert from "node:assert/strict";
import { applyDpPercent } from "./payment-copy";

test("DP percentage follows the payment setting", () => {
  assert.equal(
    applyDpPercent("DP sebesar 30% dari harga paket.", 45),
    "DP sebesar 45% dari harga paket.",
  );
  assert.equal(
    applyDpPercent("membayar DP sebesar [30]% dari harga paket.", 45),
    "membayar DP sebesar 45% dari harga paket.",
  );
});

test("other bracketed policy numbers are left alone", () => {
  assert.equal(
    applyDpPercent("Toleransi [30] menit dan file disimpan [90] hari.", 45),
    "Toleransi [30] menit dan file disimpan [90] hari.",
  );
});
