import { ROOMS } from "@/lib/booking";

/** Shared calendar query contract. Kept free of server-only imports so the
 *  client view can build the same URLs the page parses. */

export const CALENDAR_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "IN_PROGRESS",
  "COMPLETED",
  "REFUNDED",
] as const;

export type CalendarStatus = (typeof CALENDAR_STATUSES)[number];
export type CalendarMode = "bulan" | "agenda";

export type CalendarMonth = {
  year: number;
  /** 1–12, for URLs and labels. */
  month: number;
  key: string;
  start: Date;
  end: Date;
};

const MONTH_KEY = /^(\d{4})-(\d{2})$/;

export function jakartaMonthKey(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(now)
    .slice(0, 7);
}

export function parseCalendarMonth(value: string | string[] | undefined, now = new Date()): CalendarMonth {
  const raw = Array.isArray(value) ? value[0] : value;
  const match = raw?.match(MONTH_KEY) ?? null;
  const fallback = jakartaMonthKey(now);
  const valid = match
    ? Number(match[1]) >= 2000 && Number(match[1]) <= 2100 && Number(match[2]) >= 1 && Number(match[2]) <= 12
    : false;
  const key = valid && match ? `${match[1]}-${match[2]}` : fallback;
  const [year, month] = key.split("-").map(Number) as [number, number];

  return {
    year,
    month,
    key,
    start: new Date(Date.UTC(year, month - 1, 1)),
    end: new Date(Date.UTC(year, month, 1)),
  };
}

export function shiftMonth(monthKey: string, delta: number): string {
  const [year, month] = monthKey.split("-").map(Number) as [number, number];
  const shifted = new Date(Date.UTC(year, month - 1 + delta, 1));
  return `${shifted.getUTCFullYear()}-${String(shifted.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function isCalendarRoom(value: string): boolean {
  return value === "semua" || ROOMS.some((room) => room.id === value);
}

export function isCalendarStatus(value: string): value is CalendarStatus {
  return (CALENDAR_STATUSES as readonly string[]).includes(value);
}

export type CalendarFilters = {
  room: string;
  mode: CalendarMode | "";
  status: CalendarStatus | "";
};

export function parseCalendarFilters(params: Record<string, string | string[] | undefined>): CalendarFilters {
  const pick = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const room = pick("ruang") ?? "semua";
  const mode = pick("mode") ?? "";
  const status = pick("status") ?? "";

  return {
    room: isCalendarRoom(room) ? room : "semua",
    mode: mode === "bulan" || mode === "agenda" ? mode : "",
    status: isCalendarStatus(status) ? status : "",
  };
}

/** Canonical shareable URL. Default month and empty filters stay out. */
export function calendarHref(
  monthKey: string,
  filters: Partial<CalendarFilters> = {},
  currentMonth = jakartaMonthKey(),
): string {
  const query = new URLSearchParams();
  if (monthKey !== currentMonth) query.set("bulan", monthKey);
  if (filters.room && filters.room !== "semua") query.set("ruang", filters.room);
  if (filters.mode) query.set("mode", filters.mode);
  if (filters.status) query.set("status", filters.status);
  const suffix = query.toString();
  return `/dashboard/calendar${suffix ? `?${suffix}` : ""}`;
}

/** End time for a session that starts at `time`; wraps at midnight. */
export function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number) as [number, number];
  const total = (((hours * 60 + mins + minutes) % 1_440) + 1_440) % 1_440;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}
