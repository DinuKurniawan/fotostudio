import assert from "node:assert/strict";
import { test } from "node:test";
import { inboxFilterQuery, parseInboxFilters } from "./inbox-filters";

test("parseInboxFilters validates status, dates, and page", () => {
  assert.deepEqual(parseInboxFilters(), { q: "", status: "ALL", dari: "", sampai: "", page: 1 });
  assert.deepEqual(parseInboxFilters({ q: "  budi ", status: "new", hal: "3" }), {
    q: "budi",
    status: "NEW",
    dari: "",
    sampai: "",
    page: 3,
  });
  assert.equal(parseInboxFilters({ status: "SPAM" }).status, "SPAM");
  assert.equal(parseInboxFilters({ status: "READ" }).status, "READ");
  assert.equal(parseInboxFilters({ status: "spam" }).status, "SPAM");
  assert.equal(parseInboxFilters({ dari: "2026-02-30" }).dari, "");
  assert.equal(parseInboxFilters({ sampai: "2026-02-10", dari: "2026-02-12" }).sampai, "");
  assert.equal(parseInboxFilters({ hal: "-1" }).page, 1);
  assert.equal(parseInboxFilters({ q: "a".repeat(120) }).q.length, 80);
});

test("inboxFilterQuery omits defaults and round-trips", () => {
  const empty = parseInboxFilters();
  assert.equal(inboxFilterQuery(empty), "");
  assert.equal(inboxFilterQuery({ ...empty, status: "ARCHIVED" }), "status=ARCHIVED");
  assert.equal(inboxFilterQuery({ ...empty, q: "budi", dari: "2026-02-01" }, 2, "msg_1"), "q=budi&dari=2026-02-01&hal=2&pesan=msg_1");

  const roundTrip = new URLSearchParams(inboxFilterQuery({ ...empty, status: "NEW", sampai: "2026-02-10" }, 3));
  assert.equal(roundTrip.get("status"), "NEW");
  assert.equal(roundTrip.get("sampai"), "2026-02-10");
  assert.equal(roundTrip.get("hal"), "3");
});
