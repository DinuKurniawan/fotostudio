import { jakartaToday } from "./format";
import { parseBookingFilters } from "./booking-filters";

/** Query-string contract for the reports page. Reuses the booking filter parser
 *  so date/room validation never diverges between the two screens. */

export type ReportFilters = {
  dari: string;
  sampai: string;
  kategori: string;
  ruang: string;
};

export type ReportGranularity = "day" | "month" | "year";

export type ReportRange = {
  dari: string;
  sampai: string;
  /** Same-length window immediately before `dari`, for period comparisons. */
  prevDari: string;
  prevSampai: string;
  days: number;
  granularity: ReportGranularity;
};

const DAY_MS = 86_400_000;
/** A studio report never needs more than a decade of history; clamping keeps
 *  the chart and the SQL buckets bounded. */
const MAX_DAYS = 3_660;

const dayOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);
const isoDay = (value: Date) => value.toISOString().slice(0, 10);

export function parseReportFilters(
  params: Record<string, string | string[] | undefined> = {},
): ReportFilters {
  const parsed = parseBookingFilters(params);
  return {
    dari: parsed.dari,
    sampai: parsed.sampai,
    kategori: parsed.kategori,
    ruang: parsed.ruang,
  };
}

export function reportFilterQuery(filters: ReportFilters): string {
  const params = new URLSearchParams();
  if (filters.dari) params.set("dari", filters.dari);
  if (filters.sampai) params.set("sampai", filters.sampai);
  if (filters.kategori) params.set("kategori", filters.kategori);
  if (filters.ruang) params.set("ruang", filters.ruang);
  return params.toString();
}

/** Defaults to the current month. A single supplied boundary is widened to the
 *  current month/today; an inverted range is swapped instead of returning empty. */
export function resolveReportRange(filters: ReportFilters, now = new Date()): ReportRange {
  const today = jakartaToday(now);
  const monthStart = `${today.slice(0, 7)}-01`;
  let dari = filters.dari || monthStart;
  let sampai = filters.sampai || today;

  if (filters.dari && !filters.sampai) sampai = filters.dari > today ? filters.dari : today;
  if (!filters.dari && filters.sampai) dari = filters.sampai < monthStart ? filters.sampai : monthStart;
  if (dari > sampai) [dari, sampai] = [sampai, dari];

  const earliest = isoDay(new Date(dayOnly(sampai).getTime() - (MAX_DAYS - 1) * DAY_MS));
  if (dari < earliest) dari = earliest;

  const days = Math.round((dayOnly(sampai).getTime() - dayOnly(dari).getTime()) / DAY_MS) + 1;
  const prevSampai = isoDay(new Date(dayOnly(dari).getTime() - DAY_MS));
  const prevDari = isoDay(new Date(dayOnly(prevSampai).getTime() - (days - 1) * DAY_MS));

  return {
    dari,
    sampai,
    prevDari,
    prevSampai,
    days,
    granularity: days <= 31 ? "day" : days <= 366 ? "month" : "year",
  };
}

const dayLabel = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const monthLabel = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

export type ReportBucket = { key: string; label: string };

/** Bucket keys match the `to_char(date_trunc(...), 'YYYY-MM-DD')` values the
 *  report queries return, so zero-value periods can be filled in reliably. */
export function reportBuckets(
  range: Pick<ReportRange, "dari" | "sampai" | "granularity">,
): ReportBucket[] {
  const buckets: ReportBucket[] = [];

  if (range.granularity === "day") {
    for (
      let cursor = dayOnly(range.dari);
      cursor <= dayOnly(range.sampai);
      cursor = new Date(cursor.getTime() + DAY_MS)
    ) {
      buckets.push({ key: isoDay(cursor), label: dayLabel.format(cursor) });
    }
    return buckets;
  }

  if (range.granularity === "month") {
    const [startYear, startMonth] = range.dari.split("-").map(Number) as [number, number];
    const [endYear, endMonth] = range.sampai.split("-").map(Number) as [number, number];
    let year = startYear;
    let month = startMonth;
    while (year < endYear || (year === endYear && month <= endMonth)) {
      const date = new Date(Date.UTC(year, month - 1, 1));
      buckets.push({ key: isoDay(date), label: monthLabel.format(date) });
      month += 1;
      if (month > 12) {
        month = 1;
        year += 1;
      }
    }
    return buckets;
  }

  const startYear = Number(range.dari.slice(0, 4));
  const endYear = Number(range.sampai.slice(0, 4));
  for (let year = startYear; year <= endYear; year += 1) {
    buckets.push({ key: `${year}-01-01`, label: String(year) });
  }
  return buckets;
}
