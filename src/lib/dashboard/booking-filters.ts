import { BOOKING_STATUS, PAYMENT_STATUS } from "./format";
import { ROOMS } from "@/lib/booking";

/** Query-string contract for the booking list. Shared with the client toolbar,
 *  so it must not import server-only code. */

export type BookingSort = "createdAt" | "tanggal" | "total" | "nama";

export type BookingFilters = {
  q: string;
  status: string;
  bayar: string;
  kategori: string;
  ruang: string;
  tagihan: string;
  dari: string;
  sampai: string;
  urut: BookingSort;
  arah: "asc" | "desc";
  page: number;
};

export const BOOKING_PAGE_SIZE = 25;
export const BOOKING_SORTS: BookingSort[] = ["createdAt", "tanggal", "total", "nama"];
export const BOOKING_TAGIHAN = ["tanpa", "telat", "aktif"] as const;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).trim();
}

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseBookingFilters(
  params: Record<string, string | string[] | undefined> = {},
): BookingFilters {
  const status = first(params.status);
  const bayar = first(params.bayar);
  const tagihan = first(params.tagihan);
  const [sort, direction] = first(params.urut).split(":");
  const page = Number.parseInt(first(params.hal), 10);
  const dari = first(params.dari);
  const sampai = first(params.sampai);

  return {
    q: first(params.q).slice(0, 80),
    status: Object.hasOwn(BOOKING_STATUS, status) ? status : "",
    bayar: Object.hasOwn(PAYMENT_STATUS, bayar) ? bayar : "",
    kategori: first(params.kategori).slice(0, 40),
    ruang: ROOMS.some((room) => room.id === first(params.ruang)) ? first(params.ruang) : "",
    tagihan: (BOOKING_TAGIHAN as readonly string[]).includes(tagihan) ? tagihan : "",
    dari: isDate(dari) ? dari : "",
    sampai: isDate(sampai) ? sampai : "",
    urut: BOOKING_SORTS.includes(sort as BookingSort) ? (sort as BookingSort) : "createdAt",
    arah: direction === "asc" ? "asc" : "desc",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

/** Canonical query string; values that match the defaults are omitted. */
export function bookingFilterQuery(filters: BookingFilters, page = filters.page): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.bayar) params.set("bayar", filters.bayar);
  if (filters.kategori) params.set("kategori", filters.kategori);
  if (filters.ruang) params.set("ruang", filters.ruang);
  if (filters.tagihan) params.set("tagihan", filters.tagihan);
  if (filters.dari) params.set("dari", filters.dari);
  if (filters.sampai) params.set("sampai", filters.sampai);
  if (filters.urut !== "createdAt" || filters.arah !== "desc") {
    params.set("urut", `${filters.urut}:${filters.arah}`);
  }
  if (page > 1) params.set("hal", String(page));
  return params.toString();
}

export function hasBookingFilters(filters: BookingFilters): boolean {
  return Boolean(
    filters.q ||
      filters.status ||
      filters.bayar ||
      filters.kategori ||
      filters.ruang ||
      filters.tagihan ||
      filters.dari ||
      filters.sampai ||
      filters.urut !== "createdAt" ||
      filters.arah !== "desc",
  );
}
