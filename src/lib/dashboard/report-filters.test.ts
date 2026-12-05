import test from "node:test";
import assert from "node:assert/strict";
import {
  parseReportFilters,
  reportBuckets,
  reportFilterQuery,
  resolveReportRange,
} from "./report-filters";

const NOW = new Date("2026-12-05T04:00:00.000Z");

test("report filters default to the current month in Jakarta", () => {
  const filters = parseReportFilters();
  assert.deepEqual(filters, { dari: "", sampai: "", kategori: "", ruang: "" });

  const range = resolveReportRange(filters, NOW);
  assert.equal(range.dari, "2026-12-01");
  assert.equal(range.sampai, "2026-12-05");
  assert.equal(range.prevDari, "2026-11-26");
  assert.equal(range.prevSampai, "2026-11-30");
  assert.equal(range.days, 5);
  assert.equal(range.granularity, "day");
});

test("single boundaries and inverted ranges resolve without empty results", () => {
  const onlyStart = resolveReportRange(
    { dari: "2026-10-10", sampai: "", kategori: "", ruang: "" },
    NOW,
  );
  assert.deepEqual([onlyStart.dari, onlyStart.sampai], ["2026-10-10", "2026-12-05"]);

  const onlyEnd = resolveReportRange(
    { dari: "", sampai: "2026-11-15", kategori: "", ruang: "" },
    NOW,
  );
  assert.deepEqual([onlyEnd.dari, onlyEnd.sampai], ["2026-11-15", "2026-11-15"]);

  const inverted = resolveReportRange(
    { dari: "2026-12-05", sampai: "2026-11-01", kategori: "", ruang: "" },
    NOW,
  );
  assert.deepEqual([inverted.dari, inverted.sampai], ["2026-11-01", "2026-12-05"]);
});

test("granularity follows the selected span", () => {
  const at = (sampai: string) =>
    resolveReportRange({ dari: "2026-01-01", sampai, kategori: "", ruang: "" }, NOW);
  assert.equal(at("2026-01-31").granularity, "day");
  assert.equal(at("2026-02-01").granularity, "month");

  const year = resolveReportRange(
    { dari: "2026-01-01", sampai: "2026-12-31", kategori: "", ruang: "" },
    NOW,
  );
  assert.equal(year.granularity, "month");
});

test("a decade-long range is clamped to the last ten years", () => {
  const range = resolveReportRange(
    { dari: "1900-01-01", sampai: "2026-12-05", kategori: "", ruang: "" },
    NOW,
  );
  assert.equal(range.days, 3_660);
  assert.equal(range.granularity, "year");
  assert.equal(reportBuckets(range).length, 11);
});

test("buckets cover every period with stable keys and labels", () => {
  const days = resolveReportRange(
    { dari: "2026-12-01", sampai: "2026-12-03", kategori: "", ruang: "" },
    NOW,
  );
  assert.deepEqual(reportBuckets(days), [
    { key: "2026-12-01", label: "1 Des" },
    { key: "2026-12-02", label: "2 Des" },
    { key: "2026-12-03", label: "3 Des" },
  ]);

  const months = resolveReportRange(
    { dari: "2026-11-01", sampai: "2027-01-31", kategori: "", ruang: "" },
    NOW,
  );
  assert.deepEqual(
    reportBuckets(months).map((bucket) => bucket.key),
    ["2026-11-01", "2026-12-01", "2027-01-01"],
  );
});

test("the canonical query keeps only report filters", () => {
  assert.equal(
    reportFilterQuery({ dari: "2026-12-01", sampai: "2026-12-05", kategori: "wedding", ruang: "studio-a" }),
    "dari=2026-12-01&sampai=2026-12-05&kategori=wedding&ruang=studio-a",
  );
  assert.equal(reportFilterQuery({ dari: "", sampai: "", kategori: "", ruang: "" }), "");
});

test("unknown rooms and malformed dates are dropped by the shared parser", () => {
  const filters = parseReportFilters({ ruang: "garage", dari: "2026-13-40" });
  assert.deepEqual(filters, { dari: "", sampai: "", kategori: "", ruang: "" });
});
