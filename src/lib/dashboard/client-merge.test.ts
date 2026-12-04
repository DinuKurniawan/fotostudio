import assert from "node:assert/strict";
import { test } from "node:test";
import { mergeTags, partitionDeletable, waKey } from "./client-merge";

test("waKey treats the same number in 08 and 62 form as one key", () => {
  assert.equal(waKey("0812-3456-7890"), "34567890");
  assert.equal(waKey("6281234567890"), "34567890");
  assert.equal(waKey("+62 812 3456 7890"), "34567890");
  assert.equal(waKey("12345"), "12345");
  assert.equal(waKey(""), "");
});

test("mergeTags keeps order, removes duplicates and caps at twelve", () => {
  assert.deepEqual(mergeTags(["repeat", "vip"], ["vip", "korporat"]), ["repeat", "vip", "korporat"]);
  assert.equal(mergeTags(Array.from({ length: 10 }, (_, i) => `a${i}`), ["b1", "b2", "b3", "b4"]).length, 12);
});

test("partitionDeletable separates clients with active bookings", () => {
  assert.deepEqual(partitionDeletable(["a", "b", "c"], new Set(["b"])), {
    deletable: ["a", "c"],
    skipped: ["b"],
  });
  assert.deepEqual(partitionDeletable([], new Set()), { deletable: [], skipped: [] });
});
