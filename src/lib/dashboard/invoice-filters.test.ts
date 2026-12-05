import test from "node:test";
import assert from "node:assert/strict";
import {
  invoiceFilterQuery,
  hasInvoiceFilters,
  parseInvoiceFilters,
  INVOICE_PAGE_SIZE,
} from "./invoice-filters";
import { effectiveInvoiceStatus } from "./receivables";

const NOW = new Date("2026-06-15T00:00:00.000Z");

test("invoice filters default to newest first, page one", () => {
  const filters = parseInvoiceFilters();
  assert.deepEqual(filters, { q: "", status: "", urut: "createdAt", arah: "desc", page: 1 });
  assert.equal(hasInvoiceFilters(filters), false);
  assert.equal(invoiceFilterQuery(filters), "");
});

test("unknown invoice status and sort fall back to defaults", () => {
  const filters = parseInvoiceFilters({ status: "NOPE", urut: "nama:asc", hal: "-4" });
  assert.equal(filters.status, "");
  assert.equal(filters.urut, "createdAt");
  assert.equal(filters.arah, "desc");
  assert.equal(filters.page, 1);
});

test("OVERDUE is an accepted filter even though it is never stored", () => {
  assert.equal(parseInvoiceFilters({ status: "OVERDUE" }).status, "OVERDUE");
});

test("invoice filters round-trip through the query string", () => {
  const filters = parseInvoiceFilters({ q: "INV-202606", status: "SENT", urut: "jatuhTempo:asc", hal: "2" });
  const again = parseInvoiceFilters(Object.fromEntries(new URLSearchParams(invoiceFilterQuery(filters))));
  assert.deepEqual(again, filters);
  assert.equal(INVOICE_PAGE_SIZE > 0, true);
});

test("effective status marks only unpaid SENT invoices past due as OVERDUE", () => {
  const past = new Date(NOW.getTime() - 86_400_000);
  const future = new Date(NOW.getTime() + 86_400_000);
  assert.equal(effectiveInvoiceStatus("SENT", past, NOW), "OVERDUE");
  assert.equal(effectiveInvoiceStatus("SENT", future, NOW), "SENT");
  assert.equal(effectiveInvoiceStatus("PAID", past, NOW), "PAID");
  assert.equal(effectiveInvoiceStatus("VOID", past, NOW), "VOID");
  assert.equal(effectiveInvoiceStatus("DRAFT", past, NOW), "DRAFT");
});
