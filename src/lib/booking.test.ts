import test from "node:test";
import assert from "node:assert/strict";
import {
  computeAvailability,
  normaliseSumber,
  occupiedStarts,
  priceOf,
  rescheduleBlockedReason,
} from "./booking";

const PKG = { id: "wedding-essential", durasiMenit: 480 };
const ROOM = "studio-a";
/** 2026-12-04 is a Friday; 2026-12-06 a Sunday. */
const NOW = new Date("2026-12-01T03:00:00.000Z");

test("closed weekday blocks every slot", () => {
  const result = computeAvailability("2026-12-06", PKG, ROOM, NOW);
  assert.ok(result.slots.length > 0);
  assert.ok(result.slots.every((slot) => slot.status === "DITUTUP"));
  assert.match(result.closed ?? "", /tutup/);
});

test("past date is closed", () => {
  const result = computeAvailability("2026-11-30", PKG, ROOM, NOW);
  assert.ok(result.slots.every((slot) => slot.status === "DITUTUP"));
  assert.match(result.closed ?? "", /lewat/);
});

test("dashboard block closes the date", () => {
  const open = computeAvailability("2026-12-04", PKG, ROOM, NOW);
  assert.ok(open.slots.some((slot) => slot.status === "TERSEDIA"));

  const blocked = computeAvailability("2026-12-04", PKG, ROOM, NOW, new Set(), true);
  assert.ok(blocked.slots.every((slot) => slot.status === "DITUTUP"));
  assert.match(blocked.closed ?? "", /diblokir/);
});

test("booked start times are full, the rest stay open", () => {
  const result = computeAvailability("2026-12-04", PKG, ROOM, NOW, new Set(["09:30"]));
  assert.equal(result.slots.find((slot) => slot.waktu === "09:30")?.status, "PENUH");
  assert.equal(result.slots.find((slot) => slot.waktu === "09:00")?.status, "TERSEDIA");
});

test("slots earlier than now in Jakarta are closed on the same day", () => {  const now = new Date("2026-12-01T03:15:00.000Z"); // 10:15 WIB
  const result = computeAvailability("2026-12-01", PKG, ROOM, now);
  assert.equal(result.slots.find((slot) => slot.waktu === "09:00")?.status, "DITUTUP");
  assert.equal(result.slots.find((slot) => slot.waktu === "10:00")?.status, "DITUTUP");
  assert.notEqual(result.slots.find((slot) => slot.waktu === "11:00")?.status, "DITUTUP");
});

test("a 2-hour session blocks its own and overlapping start times", () => {
  assert.deepEqual(occupiedStarts("09:00", 120), ["09:00", "09:30", "10:00", "10:30"]);

  const result = computeAvailability(
    "2026-12-04",
    PKG,
    ROOM,
    NOW,
    new Set(occupiedStarts("09:00", 120)),
  );
  for (const waktu of ["09:00", "09:30", "10:00"]) {
    assert.equal(result.slots.find((slot) => slot.waktu === waktu)?.status, "PENUH");
  }
});

test("dashboard policy changes hours, step, and closed weekdays", () => {
  const policy = {
    openHour: 10,
    closeHour: 16,
    slotStepMinutes: 60,
    maxPeople: 8,
    holdMinutes: 15,
    closedWeekdays: [5],
  };
  const friday = computeAvailability("2026-12-04", { id: "p", durasiMenit: 60 }, ROOM, NOW, new Set(), false, policy);
  assert.match(friday.closed ?? "", /tutup/);

  const monday = computeAvailability("2026-12-07", { id: "p", durasiMenit: 60 }, ROOM, NOW, new Set(), false, policy);
  assert.deepEqual(
    monday.slots.filter((slot) => slot.status === "TERSEDIA").map((slot) => slot.waktu),
    ["10:00", "11:00", "12:00", "13:00", "14:00", "15:00"],
  );
});

test("reschedule needs an active booking and at least 48 hours", () => {  // Session 2026-12-04 09:00 WIB; now is 2026-12-01 10:00 WIB.
  const now = new Date("2026-12-01T03:00:00.000Z");
  assert.equal(rescheduleBlockedReason("CONFIRMED", "2026-12-04", "09:00", now), null);
  assert.match(rescheduleBlockedReason("PENDING", "2026-12-02", "09:00", now) ?? "", /2 hari/);
  assert.match(rescheduleBlockedReason("CANCELLED", "2026-12-04", "09:00", now) ?? "", /status/);
});

test("deposit is 30% of the total", () => {
  const price = priceOf({ harga: 6_500_000 } as never, 0);
  assert.deepEqual(price, { total: 6_500_000, dp: 1_950_000, sisa: 4_550_000 });
});

test("inquiry source becomes a stable report token", () => {
  assert.equal(normaliseSumber("Instagram"), "instagram");
  assert.equal(normaliseSumber("  Instagram Ads  "), "instagram-ads");
  assert.equal(normaliseSumber("https://www.tiktok.com/@studio?utm_source=ig"), "tiktok.com");
  assert.equal(normaliseSumber("www.google.com"), "google.com");
  assert.equal(normaliseSumber(""), "langsung");
  assert.equal(normaliseSumber("??? "), "langsung");
  assert.equal(normaliseSumber("x".repeat(80)).length, 40);
});
