import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { BANK_GROUPS, bankInitials, findBank, isKnownBank } from "./banks";

test("bank catalogue is unique and every logo slug resolves to a file", () => {
  const names = new Set<string>();
  for (const group of BANK_GROUPS) {
    for (const bank of group.banks) {
      assert.ok(!names.has(bank.name), `duplicate bank: ${bank.name}`);
      names.add(bank.name);
      if (bank.logo) {
        assert.ok(
          existsSync(`public/banks/${bank.logo}.svg`),
          `missing logo file: public/banks/${bank.logo}.svg`,
        );
      }
    }
  }
  assert.equal(names.size, 97);
});

test("bank lookups resolve catalogue entries", () => {
  assert.equal(findBank("Bank Central Asia (BCA)")?.logo, "bca");
  assert.equal(findBank("Bank Tidak Ada"), undefined);
  assert.ok(isKnownBank("Bank Mandiri"));
  assert.ok(!isKnownBank(""));
  assert.equal(bankInitials("Bank Central Asia (BCA)"), "CA");
});
