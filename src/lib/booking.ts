import { z } from "zod";
import { normaliseWa, waSchema } from "@/lib/validation";

/** Business configuration — keep these in one place so pricing and policy
 *  changes never need a code hunt. */
export const BOOKING_CONFIG = {
  dpPercent: 30,
  holdMinutes: 10,
  openHour: 9,
  closeHour: 18,
  /** Closed on Sunday (0), matching the studio's weekly day off. */
  closedWeekdays: [0],
  /** Hand-picked closures; the dashboard adds `blocked_dates` on top. */
  blockedDates: ["2026-12-25", "2027-01-01"],
  slotStepMinutes: 30,
  maxPeople: 20,
} as const;

/** Reschedule policy: free, once, and at least two days before the session. */
export const RESCHEDULE_CONFIG = { minHours: 48, maxPerBooking: 1 } as const;

export type BookingPolicy = {
  openHour: number;
  closeHour: number;
  slotStepMinutes: number;
  maxPeople: number;
  holdMinutes: number;
  closedWeekdays: readonly number[];
};

/** Session start in Jakarta (+07:00) as an absolute instant. */
export function sessionStart(tanggal: string, waktu: string): Date {
  return new Date(`${tanggal}T${waktu}:00+07:00`);
}

/** Why the booking cannot move, or null when it can. */
export function rescheduleBlockedReason(
  status: string,
  tanggal: string,
  waktu: string,
  now = new Date(),
): string | null {
  if (status !== "PENDING" && status !== "CONFIRMED") {
    return "Booking dengan status ini tidak bisa dijadwal ulang.";
  }
  const hours = (sessionStart(tanggal, waktu).getTime() - now.getTime()) / 3_600_000;
  if (hours < RESCHEDULE_CONFIG.minHours) {
    return `Jadwal ulang paling lambat ${RESCHEDULE_CONFIG.minHours / 24} hari sebelum sesi.`;
  }
  return null;
}

export const ROOMS = [
  { id: "studio-a", nama: "Studio A" },
  { id: "studio-b", nama: "Studio B" },
  { id: "self-photo", nama: "Self-Photo Room" },
] as const;

export type RoomId = (typeof ROOMS)[number]["id"];

export function isRoomId(value: string): value is RoomId {
  return ROOMS.some((room) => room.id === value);
}

/** YYYY-MM-DD in Asia/Jakarta — the only date format the API accepts. */
export function jakartaToday(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export type SlotStatus = "TERSEDIA" | "PENUH" | "DITAHAN" | "DITUTUP";

export type Slot = { waktu: string; status: SlotStatus; reason?: string };

export type SlotPackage = { id: string; durasiMenit: number };

export type Availability = {
  tanggal: string;
  paket: string;
  ruang: string;
  slots: Slot[];
  closed?: string;
};

class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function toTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

function weekdayOf(tanggal: string): number {
  return new Date(`${tanggal}T12:00:00+07:00`).getDay();
}

function isPast(tanggal: string, waktu: string, today: string, now = new Date()): boolean {
  if (tanggal > today) return false;
  if (tanggal < today) return true;
  const jakarta = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(now);
  return toMinutes(waktu) <= toMinutes(jakarta);
}

export function computeAvailability(
  tanggal: string,
  pkg: SlotPackage,
  ruang: string,
  now = new Date(),
  /** Start times ("HH:MM") already taken by a booking. */
  busy: ReadonlySet<string> = new Set(),
  /** Date blocked by the studio from the dashboard (`blocked_dates`). */
  blocked = false,
  /** Dashboard-managed hours; defaults keep the public site working even when
   *  the settings row is missing or invalid. */
  policy: BookingPolicy = BOOKING_CONFIG,
): Availability {
  if (!isRoomId(ruang)) throw new HttpError(404, "Ruang tidak ditemukan.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal)) throw new HttpError(400, "Format tanggal harus YYYY-MM-DD.");

  const today = jakartaToday(now);
  const closedReason =
    (policy.closedWeekdays as readonly number[]).includes(weekdayOf(tanggal))
      ? "Studio tutup pada hari ini."
      : blocked || (BOOKING_CONFIG.blockedDates as readonly string[]).includes(tanggal)
        ? "Tanggal ini diblokir untuk acara internal."
        : tanggal < today
          ? "Tanggal sudah lewat."
          : null;

  const duration = pkg.durasiMenit;
  const slots: Slot[] = [];
  const lastStart = policy.closeHour * 60 - duration;

  for (let start = policy.openHour * 60; start <= lastStart; start += policy.slotStepMinutes) {
    const waktu = toTime(start);
    if (closedReason) {
      slots.push({ waktu, status: "DITUTUP", reason: closedReason });
      continue;
    }
    if (isPast(tanggal, waktu, today, now)) {
      slots.push({ waktu, status: "DITUTUP", reason: "Waktu sudah lewat." });
      continue;
    }
    if (busy.has(waktu)) {
      slots.push({ waktu, status: "PENUH" });
      continue;
    }
    slots.push({ waktu, status: "TERSEDIA" });
  }

  return {
    tanggal,
    paket: pkg.id,
    ruang,
    slots,
    ...(closedReason ? { closed: closedReason } : {}),
  };
}

/** Start times a session occupies — a 2-hour session starting at 09:00 also
 *  rules out 09:30 and 10:00, not just its own start. */
export function occupiedStarts(
  waktu: string,
  durasiMenit: number,
  step: number = BOOKING_CONFIG.slotStepMinutes,
): string[] {
  const starts: string[] = [];
  for (let offset = 0; offset < durasiMenit; offset += step) {
    starts.push(toTime(toMinutes(waktu) + offset));
  }
  return starts;
}

/** Up to three free slots closest to the requested one, for the conflict message. */
export function suggestSlots(
  tanggal: string,
  pkg: SlotPackage,
  ruang: string,
  waktu: string,
  now = new Date(),
  busy: ReadonlySet<string> = new Set(),
  policy: BookingPolicy = BOOKING_CONFIG,
): string[] {
  const requested = toMinutes(waktu);
  return computeAvailability(tanggal, pkg, ruang, now, busy, false, policy)
    .slots.filter((slot) => slot.status === "TERSEDIA")
    .sort(
      (a, b) => Math.abs(toMinutes(a.waktu) - requested) - Math.abs(toMinutes(b.waktu) - requested),
    )
    .slice(0, 3)
    .map((slot) => slot.waktu)
    .sort((a, b) => toMinutes(a) - toMinutes(b));
}

export const requestSchema = z.object({
  paket: z.string().min(1, "Paket wajib dipilih."),
  ruang: z.string().min(1, "Ruang wajib dipilih."),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid."),
  waktu: z.string().regex(/^\d{2}:\d{2}$/, "Format waktu tidak valid."),
  addons: z.array(z.string()).default([]),
});

export const bookingFormSchema = requestSchema.extend({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  whatsapp: waSchema,
  email: z.email("Format email tidak valid."),
  jumlahOrang: z.coerce
    .number()
    .int("Jumlah orang harus angka bulat.")
    .min(1, "Minimal 1 orang.")
    .max(BOOKING_CONFIG.maxPeople, `Maksimal ${BOOKING_CONFIG.maxPeople} orang.`),
  catatan: z.string().trim().max(1000).optional().default(""),
  kodePromo: z.string().trim().max(40).optional().default(""),
  sumber: z.string().trim().max(120).optional(),
  setuju: z.literal("ya", "Persetujuan Syarat & Ketentuan wajib."),
  turnstileToken: z.string().optional().default(""),
  honeypot: z.string().max(200).optional().default(""),
});

/** A stable report token: `utm_source`, a referrer hostname, or `langsung`.
 *  Free text is slugged so a campaign name cannot pollute the report. */
export function normaliseSumber(value: unknown): string {
  let candidate = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (/^https?:\/\//.test(candidate)) {
    try {
      candidate = new URL(candidate).hostname;
    } catch {
      return "langsung";
    }
  }
  candidate = candidate
    .replace(/^www\./, "")
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  return candidate || "langsung";
}

export type BookingFormInput = z.infer<typeof bookingFormSchema>;

export function priceOf(
  pkg: { harga: number },
  addonTotal: number,
  dpPercent: number = BOOKING_CONFIG.dpPercent,
) {
  const total = pkg.harga + addonTotal;
  const dp = Math.round((total * dpPercent) / 100);
  return { total, dp, sisa: total - dp };
}

export { normaliseWa };
