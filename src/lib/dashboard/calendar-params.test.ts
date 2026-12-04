import test from "node:test";
import assert from "node:assert/strict";
import {
  addMinutes,
  calendarHref,
  jakartaMonthKey,
  parseCalendarFilters,
  parseCalendarMonth,
  shiftMonth,
} from "./calendar-params";

const NOW = new Date("2026-12-04T05:00:00.000Z");

test("month defaults to the Jakarta month and has a half-open range", () => {
  assert.equal(jakartaMonthKey(NOW), "2026-12");
  const month = parseCalendarMonth(undefined, NOW);
  assert.equal(month.key, "2026-12");
  assert.equal(month.start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(month.end.toISOString(), "2027-01-01T00:00:00.000Z");
});

test("invalid month keys fall back instead of reaching Prisma", () => {
  for (const value of ["2026-13", "1999-12", "2101-01", "abc", "2026-1", "__proto__"]) {
    assert.equal(parseCalendarMonth(value, NOW).key, "2026-12");
  }
  assert.equal(parseCalendarMonth("2027-02", NOW).key, "2027-02");
});

test("shiftMonth crosses year boundaries", () => {
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(shiftMonth("2026-06", 0), "2026-06");
});

test("filters reject unknown rooms, modes and statuses", () => {
  assert.deepEqual(parseCalendarFilters({}), { room: "semua", mode: "", status: "" });
  assert.deepEqual(
    parseCalendarFilters({ ruang: "studio-b", mode: "agenda", status: "CONFIRMED" }),
    { room: "studio-b", mode: "agenda", status: "CONFIRMED" },
  );
  assert.deepEqual(parseCalendarFilters({ ruang: "garage", mode: "tahun", status: "CANCELLED" }), {
    room: "semua",
    mode: "",
    status: "",
  });
});

test("href omits defaults and keeps active filters", () => {
  assert.equal(calendarHref("2026-12", {}, "2026-12"), "/dashboard/calendar");
  assert.equal(
    calendarHref("2027-01", { room: "studio-a", mode: "agenda", status: "PENDING" }, "2026-12"),
    "/dashboard/calendar?bulan=2027-01&ruang=studio-a&mode=agenda&status=PENDING",
  );
});

test("addMinutes formats and wraps", () => {
  assert.equal(addMinutes("10:00", 90), "11:30");
  assert.equal(addMinutes("23:30", 60), "00:30");
  assert.equal(addMinutes("09:05", 5), "09:10");
});
