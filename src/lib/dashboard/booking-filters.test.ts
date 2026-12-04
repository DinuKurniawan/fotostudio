import test from "node:test";
import assert from "node:assert/strict";
import { bookingFilterQuery, hasBookingFilters, parseBookingFilters } from "./booking-filters";

test("defaults are empty with the newest sort", () => {
  const filters = parseBookingFilters();
  assert.deepEqual(filters, {
    q: "",
    status: "",
    bayar: "",
    kategori: "",
    ruang: "",
    tagihan: "",
    dari: "",
    sampai: "",
    urut: "createdAt",
    arah: "desc",
    page: 1,
  });
  assert.equal(hasBookingFilters(filters), false);
  assert.equal(bookingFilterQuery(filters), "");
});

test("unknown enum values and malformed dates are rejected", () => {
  const filters = parseBookingFilters({
    status: "__proto__",
    bayar: "NOPE",
    ruang: "garage",
    tagihan: "lunas",
    dari: "2026-13-40",
    urut: "harga:asc",
    hal: "-2",
  });
  assert.equal(filters.status, "");
  assert.equal(filters.bayar, "");
  assert.equal(filters.ruang, "");
  assert.equal(filters.tagihan, "");
  assert.equal(filters.dari, "");
  assert.equal(filters.urut, "createdAt");
  assert.equal(filters.page, 1);
});

test("filters round-trip through the query string", () => {
  const filters = parseBookingFilters({
    q: "BKG-0001",
    status: "PENDING",
    bayar: "DP_PAID",
    kategori: "wedding",
    ruang: "studio-a",
    tagihan: "telat",
    dari: "2026-01-01",
    sampai: "2026-12-31",
    urut: "total:asc",
    hal: "3",
  });
  assert.equal(filters.urut, "total");
  assert.equal(filters.arah, "asc");
  assert.equal(filters.page, 3);
  assert.equal(hasBookingFilters(filters), true);

  const query = bookingFilterQuery(filters);
  const again = parseBookingFilters(Object.fromEntries(new URLSearchParams(query)));
  assert.deepEqual(again, filters);
});

test("default sort is omitted but a non-default direction is kept", () => {
  const asc = parseBookingFilters({ urut: "createdAt:asc" });
  assert.equal(bookingFilterQuery(asc), "urut=createdAt%3Aasc");
  assert.equal(bookingFilterQuery(parseBookingFilters({})), "");
});
