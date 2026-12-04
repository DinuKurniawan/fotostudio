import assert from "node:assert/strict";
import { test } from "node:test";
import { clientFilterQuery, parseClientFilters } from "./client-filters";

test("parseClientFilters trims the query and bounds the page", () => {
  assert.deepEqual(parseClientFilters(), { q: "", page: 1 });
  assert.deepEqual(parseClientFilters({ q: "  budi  ", hal: "3" }), { q: "budi", page: 3 });
  assert.deepEqual(parseClientFilters({ q: "a".repeat(120) }).q.length, 80);
  assert.deepEqual(parseClientFilters({ hal: "0" }).page, 1);
  assert.deepEqual(parseClientFilters({ hal: "-2" }).page, 1);
  assert.deepEqual(parseClientFilters({ hal: "abc" }).page, 1);
  assert.deepEqual(parseClientFilters({ hal: "999999" }).page, 10_000);
  assert.deepEqual(parseClientFilters({ q: ["satu", "dua"] }).q, "satu");
});

test("clientFilterQuery omits defaults and round-trips", () => {
  assert.equal(clientFilterQuery({ q: "", page: 1 }), "");
  assert.equal(clientFilterQuery({ q: "budi", page: 1 }), "q=budi");
  assert.equal(clientFilterQuery({ q: "budi", page: 2 }), "q=budi&hal=2");

  const filters = parseClientFilters({ q: "siti", hal: "4" });
  const roundTrip = new URLSearchParams(clientFilterQuery(filters));
  assert.equal(roundTrip.get("q"), "siti");
  assert.equal(roundTrip.get("hal"), "4");
});
