import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_BOOKING_SETTINGS,
  bookingSettingsSchema,
  notificationPreferencesSchema,
  paymentSettingsSchema,
  seoSettingsSchema,
} from "./settings";
import { buildCalendarFeed } from "./calendar-feed";

const payment = {
  dpPercent: 30,
  dueDays: 7,
  bankName: "",
  accountNumber: "",
  accountHolder: "",
  instructions: "",
};

test("payment settings reject deposits outside 1–100", () => {
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, dpPercent: 0 }).success, false);
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, dpPercent: 101 }).success, false);
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, dpPercent: 35 }).success, true);
});

test("revenue target must be a non-negative integer", () => {
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, revenueTarget: -1 }).success, false);
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, revenueTarget: 1.5 }).success, false);
  assert.equal(paymentSettingsSchema.safeParse({ ...payment, revenueTarget: 0 }).success, true);
});

test("booking settings reject a closing hour before opening", () => {
  assert.equal(bookingSettingsSchema.safeParse(DEFAULT_BOOKING_SETTINGS).success, true);
  assert.equal(
    bookingSettingsSchema.safeParse({ ...DEFAULT_BOOKING_SETTINGS, openHour: 18, closeHour: 9 }).success,
    false,
  );
  assert.equal(
    bookingSettingsSchema.safeParse({ ...DEFAULT_BOOKING_SETTINGS, slotStepMinutes: 45 }).success,
    false,
  );
  assert.equal(
    bookingSettingsSchema.safeParse({ ...DEFAULT_BOOKING_SETTINGS, closedWeekdays: [0, 0] }).success,
    false,
  );
});

test("notification preferences default to all alerts on", () => {  assert.deepEqual(notificationPreferencesSchema.parse({}), {
    messages: true,
    bookings: true,
    payments: true,
  });
});

test("SEO rejects a malformed GA4 measurement ID", () => {
  const base = { defaultTitle: "T", defaultDescription: "D", keywords: "" };
  assert.equal(seoSettingsSchema.safeParse({ ...base, measurementId: "GA-INVALID" }).success, false);
  assert.equal(seoSettingsSchema.safeParse({ ...base, measurementId: "G-ABCDE12345" }).success, true);
});

test("calendar feed writes a Jakarta session as a UTC event", () => {
  const ics = buildCalendarFeed(
    [
      {
        kode: "BK-1",
        nama: "Ani, Budi",
        paketNama: "Essential",
        tanggal: new Date("2026-12-04T00:00:00.000Z"),
        waktu: "09:00",
        ruang: "Studio A",
      },
    ],
    new Date("2026-12-03T00:00:00.000Z"),
  );

  assert.match(ics, /DTSTART:20261204T020000Z/);
  assert.match(ics, /DTEND:20261204T030000Z/);
  assert.match(ics, /SUMMARY:Sesi foto — Ani\\, Budi/);
  assert.match(ics, /X-WR-TIMEZONE:Asia\/Jakarta/);
  assert.ok(ics.split("\r\n").every((line) => line.length <= 75));
});
