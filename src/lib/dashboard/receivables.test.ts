import test from "node:test";
import assert from "node:assert/strict";
import { invoiceAging, invoiceRemaining } from "./receivables";

const NOW = new Date("2026-06-15T00:00:00.000Z");
const invoice = (daysOverdue: number, total = 1_000, terbayar = 0, status = "SENT") => ({
  status,
  total,
  terbayar,
  jatuhTempo: new Date(NOW.getTime() - daysOverdue * 86_400_000),
});

test("remaining never drops below zero", () => {
  assert.equal(invoiceRemaining({ total: 1_000, terbayar: 1_200 }), 0);
  assert.equal(invoiceRemaining({ total: 1_000, terbayar: 400 }), 600);
});

test("aging buckets split by days past due", () => {
  const aging = invoiceAging(
    [invoice(-3), invoice(0), invoice(1), invoice(30), invoice(31), invoice(60), invoice(61)],
    NOW,
  );
  assert.equal(aging.current, 2_000);
  assert.equal(aging.days30, 2_000);
  assert.equal(aging.days60, 2_000);
  assert.equal(aging.older, 1_000);
  assert.equal(aging.total, 7_000);
});

test("paid, void, and settled invoices are excluded", () => {
  const aging = invoiceAging(
    [invoice(10, 1_000, 0, "PAID"), invoice(10, 1_000, 0, "VOID"), invoice(10, 1_000, 1_000)],
    NOW,
  );
  assert.equal(aging.total, 0);
});
