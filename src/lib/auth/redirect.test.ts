import test from "node:test";
import assert from "node:assert/strict";
import { safeNextPath } from "./redirect";

test("safeNextPath keeps same-origin paths", () => {
  assert.equal(safeNextPath("/dashboard/settings"), "/dashboard/settings");
  assert.equal(safeNextPath("/dashboard?tab=2"), "/dashboard?tab=2");
});

test("safeNextPath rejects protocol-relative and backslash hosts", () => {
  assert.equal(safeNextPath("//evil.example"), "/dashboard");
  assert.equal(safeNextPath("/\\evil.example"), "/dashboard");
  assert.equal(safeNextPath("https://evil.example"), "/dashboard");
  assert.equal(safeNextPath("javascript:alert(1)"), "/dashboard");
  assert.equal(safeNextPath(undefined), "/dashboard");
  assert.equal(safeNextPath(""), "/dashboard");
});
