import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { ROOMS } from "@/lib/booking";
import {
  BOOKING_STATUS,
  PAYMENT_METHOD_LABEL,
  categoryMeta,
  jakartaToday,
  type Tone,
} from "./format";
import {
  reportBuckets,
  resolveReportRange,
  type ReportFilters,
  type ReportRange,
} from "./report-filters";

/** Statuses whose money still belongs to the studio. Cancelled, rejected and
 *  refunded bookings are excluded from revenue and receivables. */
const OPEN_STATUSES = ["PENDING", "CONFIRMED", "IN_PROGRESS"] as const;
const CONFIRMED_STATUSES = ["CONFIRMED", "IN_PROGRESS", "COMPLETED"] as const;
const NON_REVENUE_STATUSES = ["CANCELLED", "REJECTED", "REFUNDED"] as const;

const STATUS_COLOR: Record<keyof typeof BOOKING_STATUS, string> = {
  PENDING: "var(--dash-warning)",
  CONFIRMED: "var(--dash-info)",
  IN_PROGRESS: "var(--dash-brand-500)",
  COMPLETED: "var(--dash-success)",
  CANCELLED: "var(--dash-danger)",
  REJECTED: "var(--dash-neutral)",
  REFUNDED: "var(--dash-neutral)",
};

export type ReportStatusRow = {
  key: keyof typeof BOOKING_STATUS;
  label: string;
  tone: Tone;
  color: string;
  count: number;
};

export type ReportCategoryRow = {
  key: string;
  label: string;
  color: string;
  count: number;
  value: number;
};

export type ReportPackageRow = { nama: string; count: number; value: number };

export type ReportSourceRow = { key: string; label: string; count: number };

export type ReportMethodRow = {
  key: keyof typeof PAYMENT_METHOD_LABEL;
  label: string;
  count: number;
  value: number;
};

export type ReportSeriesPoint = {
  key: string;
  label: string;
  revenue: number;
  bookings: number;
};

export type ReportSummary = {
  bookings: number;
  bookingsTrend: number | null;
  confirmed: number;
  conversion: number;
  conversionTrend: number | null;
  revenue: number;
  revenueTrend: number | null;
  average: number;
  outstanding: number;
  overdueInvoices: number;
  monthRevenue: number;
};

export type ReportData = {
  filters: ReportFilters;
  range: ReportRange;
  summary: ReportSummary;
  status: ReportStatusRow[];
  categories: ReportCategoryRow[];
  sources: ReportSourceRow[];
  packages: ReportPackageRow[];
  methods: ReportMethodRow[];
  series: ReportSeriesPoint[];
};

const dateOnly = (value: string) => new Date(`${value}T00:00:00.000Z`);

function percentTrend(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

export async function getReportData(
  filters: ReportFilters,
  now = new Date(),
): Promise<ReportData> {
  const range = resolveReportRange(filters, now);
  const from = dateOnly(range.dari);
  const to = dateOnly(range.sampai);
  const prevFrom = dateOnly(range.prevDari);
  const prevTo = dateOnly(range.prevSampai);

  const scope: Prisma.BookingWhereInput = {
    ...(filters.kategori ? { kategori: filters.kategori } : {}),
    ...(filters.ruang ? { ruang: filters.ruang } : {}),
  };
  const where: Prisma.BookingWhereInput = { ...scope, tanggal: { gte: from, lte: to } };
  const prevWhere: Prisma.BookingWhereInput = { ...scope, tanggal: { gte: prevFrom, lte: prevTo } };
  const revenueBooking: Prisma.BookingWhereInput = {
    ...scope,
    status: { notIn: [...NON_REVENUE_STATUSES] },
  };
  const paymentWhere: Prisma.PaymentWhereInput = {
    tanggal: { gte: from, lte: to },
    booking: { is: revenueBooking },
  };
  const prevPaymentWhere: Prisma.PaymentWhereInput = {
    tanggal: { gte: prevFrom, lte: prevTo },
    booking: { is: revenueBooking },
  };
  const openWhere: Prisma.BookingWhereInput = {
    ...where,
    status: { in: [...OPEN_STATUSES] },
  };

  const today = jakartaToday(now);
  const monthFrom = dateOnly(`${today.slice(0, 7)}-01`);
  const monthTo = dateOnly(today);

  const categorySql = filters.kategori
    ? Prisma.sql`AND b."kategori" = ${filters.kategori}`
    : Prisma.empty;
  const roomSql = filters.ruang ? Prisma.sql`AND b."ruang" = ${filters.ruang}` : Prisma.empty;

  const [
    bookings,
    confirmed,
    prevBookings,
    prevConfirmed,
    bookingValue,
    statusRows,
    categoryRows,
    sourceRows,
    packageRows,
    revenueSum,
    prevRevenueSum,
    methodRows,
    openValue,
    openPaid,
    overdueInvoices,
    monthRevenue,
    bookingSeries,
    revenueSeries,
  ] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.count({ where: { ...where, status: { in: [...CONFIRMED_STATUSES] } } }),
    prisma.booking.count({ where: prevWhere }),
    prisma.booking.count({ where: { ...prevWhere, status: { in: [...CONFIRMED_STATUSES] } } }),
    prisma.booking.aggregate({ where, _sum: { total: true } }),
    prisma.booking.groupBy({ by: ["status"], where, _count: { _all: true } }),
    prisma.booking.groupBy({
      by: ["kategori"],
      where,
      _count: { _all: true },
      _sum: { total: true },
    }),
    prisma.booking.groupBy({
      by: ["sumber"],
      where,
      _count: { _all: true },
    }),
    prisma.booking.groupBy({
      by: ["paketNama"],
      where,
      _count: { _all: true },
      _sum: { total: true },
    }),
    prisma.payment.aggregate({ where: paymentWhere, _sum: { jumlah: true } }),
    prisma.payment.aggregate({ where: prevPaymentWhere, _sum: { jumlah: true } }),
    prisma.payment.groupBy({
      by: ["metode"],
      where: paymentWhere,
      _count: { _all: true },
      _sum: { jumlah: true },
    }),
    prisma.booking.aggregate({ where: openWhere, _sum: { total: true } }),
    // Every payment ever recorded against the period's still-open bookings.
    prisma.payment.aggregate({
      where: { booking: { is: openWhere } },
      _sum: { jumlah: true },
    }),
    prisma.invoice.count({
      where: {
        booking: { is: where },
        status: { in: ["SENT", "OVERDUE"] },
        jatuhTempo: { lt: now },
      },
    }),
    prisma.payment.aggregate({
      where: {
        tanggal: { gte: monthFrom, lte: monthTo },
        booking: { is: { status: { notIn: [...NON_REVENUE_STATUSES] } } },
      },
      _sum: { jumlah: true },
    }),
    prisma.$queryRaw<{ bucket: string; count: number }[]>`
      SELECT to_char(date_trunc(${range.granularity}, b."tanggal"), 'YYYY-MM-DD') AS bucket,
             COUNT(*)::int AS count
      FROM "bookings" b
      WHERE b."tanggal" >= ${range.dari} AND b."tanggal" <= ${range.sampai}
      ${categorySql}
      ${roomSql}
      GROUP BY 1
      ORDER BY 1
    `,
    prisma.$queryRaw<{ bucket: string; total: bigint }[]>`
      SELECT to_char(date_trunc(${range.granularity}, p."tanggal"), 'YYYY-MM-DD') AS bucket,
             COALESCE(SUM(p."jumlah"), 0)::bigint AS total
      FROM "payments" p
      JOIN "bookings" b ON b."id" = p."bookingId"
      WHERE p."tanggal" >= ${range.dari} AND p."tanggal" <= ${range.sampai}
        AND b."status" NOT IN ('CANCELLED', 'REJECTED', 'REFUNDED')
      ${categorySql}
      ${roomSql}
      GROUP BY 1
      ORDER BY 1
    `,
  ]);

  const revenue = revenueSum._sum.jumlah ?? 0;
  const prevRevenue = prevRevenueSum._sum.jumlah ?? 0;
  const conversion = bookings === 0 ? 0 : Math.round((confirmed / bookings) * 1000) / 10;
  const prevConversion =
    prevBookings === 0 ? 0 : Math.round((prevConfirmed / prevBookings) * 1000) / 10;
  const totalValue = bookingValue._sum.total ?? 0;

  const statusCount = new Map(statusRows.map((row) => [row.status, row._count._all]));
  const status = (Object.keys(BOOKING_STATUS) as (keyof typeof BOOKING_STATUS)[]).map((key) => ({
    key,
    label: BOOKING_STATUS[key].label,
    tone: BOOKING_STATUS[key].tone,
    color: STATUS_COLOR[key],
    count: statusCount.get(key) ?? 0,
  }));

  const categories = categoryRows
    .map((row) => {
      const meta = categoryMeta(row.kategori);
      return {
        key: row.kategori,
        label: meta.label,
        color: meta.color,
        count: row._count._all,
        value: row._sum.total ?? 0,
      };
    })
    .sort((a, b) => b.count - a.count || b.value - a.value);

  const sources = sourceRows
    .map((row) => {
      const key = row.sumber ?? "";
      return {
        key,
        label: key === "" ? "Tidak tercatat" : key === "langsung" ? "Langsung / tanpa referensi" : key === "manual" ? "Input manual" : key,
        count: row._count._all,
      };
    })
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));

  const packages = packageRows
    .map((row) => ({
      nama: row.paketNama,
      count: row._count._all,
      value: row._sum.total ?? 0,
    }))
    .sort((a, b) => b.count - a.count || b.value - a.value);

  const methods = methodRows
    .map((row) => ({
      key: row.metode,
      label: PAYMENT_METHOD_LABEL[row.metode],
      count: row._count._all,
      value: row._sum.jumlah ?? 0,
    }))
    .sort((a, b) => b.value - a.value);

  const bookingBuckets = new Map(bookingSeries.map((row) => [row.bucket, Number(row.count)]));
  const revenueBuckets = new Map(revenueSeries.map((row) => [row.bucket, Number(row.total)]));
  const series = reportBuckets(range).map((bucket) => ({
    ...bucket,
    bookings: bookingBuckets.get(bucket.key) ?? 0,
    revenue: revenueBuckets.get(bucket.key) ?? 0,
  }));

  return {
    filters,
    range,
    summary: {
      bookings,
      bookingsTrend: percentTrend(bookings, prevBookings),
      confirmed,
      conversion,
      conversionTrend: percentTrend(conversion, prevConversion),
      revenue,
      revenueTrend: percentTrend(revenue, prevRevenue),
      average: bookings === 0 ? 0 : Math.round(totalValue / bookings),
      outstanding: Math.max(0, (openValue._sum.total ?? 0) - (openPaid._sum.jumlah ?? 0)),
      overdueInvoices,
      monthRevenue: monthRevenue._sum.jumlah ?? 0,
    },
    status,
    categories,
    sources,
    packages,
    methods,
    series,
  };
}

/** One CSV with every table on the page, so finance can keep the same numbers
 *  in a spreadsheet without re-deriving them. */
export function reportToCsv(data: ReportData): string {
  const cell = (value: string | number | null | undefined): string => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const row = (values: (string | number | null | undefined)[]) => values.map(cell).join(",");
  const lines: string[] = [];

  lines.push(row(["Periode", `${data.range.dari} s/d ${data.range.sampai}`]));
  lines.push(row(["Kategori", data.filters.kategori ? categoryMeta(data.filters.kategori).label : "Semua"]));
  lines.push(row(["Ruang", ROOMS.find((room) => room.id === data.filters.ruang)?.nama ?? "Semua"]));
  lines.push("");

  lines.push(row(["Metrik", "Nilai"]));
  lines.push(row(["Pendapatan (Rp)", data.summary.revenue]));
  lines.push(row(["Booking", data.summary.bookings]));
  lines.push(row(["Booking dikonfirmasi", data.summary.confirmed]));
  lines.push(row(["Tingkat konversi (%)", data.summary.conversion]));
  lines.push(row(["Rata-rata nilai booking (Rp)", data.summary.average]));
  lines.push(row(["Piutang (Rp)", data.summary.outstanding]));
  lines.push(row(["Invoice lewat jatuh tempo", data.summary.overdueInvoices]));
  lines.push("");

  lines.push(row(["Status booking", "Jumlah"]));
  for (const status of data.status) lines.push(row([status.label, status.count]));
  lines.push("");

  lines.push(row(["Kategori", "Booking", "Nilai (Rp)"]));
  for (const item of data.categories) lines.push(row([item.label, item.count, item.value]));
  lines.push("");

  lines.push(row(["Sumber inquiry", "Booking"]));
  for (const item of data.sources) lines.push(row([item.label, item.count]));
  lines.push("");

  lines.push(row(["Paket", "Booking", "Nilai (Rp)"]));
  for (const item of data.packages) lines.push(row([item.nama, item.count, item.value]));
  lines.push("");

  lines.push(row(["Metode pembayaran", "Transaksi", "Nilai (Rp)"]));
  for (const item of data.methods) lines.push(row([item.label, item.count, item.value]));
  lines.push("");

  lines.push(row(["Periode", "Pendapatan (Rp)", "Booking"]));
  for (const point of data.series) lines.push(row([point.key, point.revenue, point.bookings]));

  return lines.join("\r\n");
}
