import "server-only";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, type SessionUser } from "@/lib/auth/session";
import type { UserRole } from "@/generated/prisma/enums";
import { getNotificationPreferences } from "@/lib/settings-store";
import { jakartaMonthStart, jakartaToday } from "./format";

/** Dashboard reads are request-scoped: the whole admin runs on live DB rows.
 *  Nothing here is cached, so a change made in another tab shows on refresh. */

export type DashboardScope = "overview" | "bookings" | "calendar" | "clients" | "inbox" | "manage" | "payments" | "reports" | "settings";

const ROLE_SCOPE: Record<UserRole, DashboardScope[]> = {
  OWNER: ["overview", "bookings", "calendar", "clients", "inbox", "manage", "payments", "reports", "settings"],
  STAFF: ["overview", "bookings", "calendar", "clients", "inbox", "manage", "payments", "settings"],
  EDITOR: ["overview", "manage", "settings"],
};

/** Server-side authorization. The UI hides what a role can't use; this is the
 *  enforcement that actually matters (DESIGN-DASHBOARD.md §6). */
export async function requireScope(scope: DashboardScope): Promise<SessionUser> {
  const user = await requireUser();
  if (!ROLE_SCOPE[user.role].includes(scope)) notFound();
  return user;
}

export function canAccess(role: UserRole, scope: DashboardScope): boolean {
  return ROLE_SCOPE[role].includes(scope);
}

export async function listBookings() {
  return prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: { client: true },
    take: 200,
  });
}

export async function getBooking(kode: string) {
  return prisma.booking.findUnique({
    where: { kode },
    include: {
      client: true,
      payments: { orderBy: { tanggal: "desc" } },
      invoice: true,
      logs: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
}

export async function listClients() {
  return prisma.client.findMany({
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { bookings: true } } },
    take: 200,
  });
}

export async function getClient(id: string) {
  return prisma.client.findUnique({
    where: { id },
    include: { bookings: { orderBy: { tanggal: "desc" } } },
  });
}

export async function listMessages() {
  return prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 100 });
}

export async function listTestimonials() {
  return prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: [{ urutan: "asc" }, { slug: "asc" }] });
}

/** Price catalog for the manage screen: hidden rows included, children ordered. */
export async function listPackagesForManage() {
  return prisma.package.findMany({
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    include: {
      cetak: { orderBy: { urutan: "asc" } },
      fasilitas: { orderBy: { urutan: "asc" } },
    },
  });
}

export async function listAddOnsForManage() {
  return prisma.addOn.findMany({ orderBy: [{ urutan: "asc" }, { nama: "asc" }] });
}

export async function listGalleries() {
  return prisma.gallery.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { photos: true } },
      photos: { select: { src: true } },
    },
  });
}

export async function getGallery(id: string) {
  return prisma.gallery.findUnique({
    where: { id },
    include: { photos: { orderBy: [{ urutan: "asc" }, { createdAt: "asc" }] } },
  });
}

export async function listPosts() {
  return prisma.post.findMany({ orderBy: { updatedAt: "desc" } });
}

export async function listJobs() {
  return prisma.job.findMany({
    orderBy: { ditutup: "desc" },
    include: { _count: { select: { applicants: true } } },
  });
}

export async function listApplicants() {
  return prisma.applicant.findMany({
    orderBy: { createdAt: "desc" },
    include: { job: true },
    take: 200,
  });
}

export async function listInvoices() {
  return prisma.invoice.findMany({
    orderBy: { createdAt: "desc" },
    include: { booking: true },
    take: 200,
  });
}

/** Bookings that still need an invoice, newest first. */
export async function listUninvoicedBookings() {
  return prisma.booking.findMany({
    where: {
      invoice: null,
      status: { notIn: ["CANCELLED", "REJECTED", "REFUNDED"] },
    },
    orderBy: { createdAt: "desc" },
    select: { kode: true, nama: true, total: true },
    take: 20,
  });
}

/** Counts behind the shell's notification dot (NTF-01). Disabled categories are
 *  not queried at all, so the preference also saves database work. */
export async function getAlertCounts(role: UserRole, userId: string, now = new Date()) {
  const prefs = await getNotificationPreferences(userId);
  const [messages, bookings, payments] = await Promise.all([
    canAccess(role, "inbox") && prefs.messages
      ? prisma.message.count({ where: { status: "NEW" } })
      : 0,
    canAccess(role, "bookings") && prefs.bookings
      ? prisma.booking.count({ where: { status: "PENDING" } })
      : 0,
    canAccess(role, "payments") && prefs.payments
      ? prisma.payment.count({ where: { createdAt: { gte: new Date(now.getTime() - 86_400_000) } } })
      : 0,
  ]);
  return { messages, bookings, payments };
}

export async function listBrands() {
  return prisma.brand.findMany({ orderBy: { urutan: "asc" } });
}

export async function listUsers() {
  return prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });
}

export async function listBlockedDates() {
  return prisma.blockedDate.findMany({ orderBy: { tanggal: "asc" } });
}

export type DashboardMetrics = Awaited<ReturnType<typeof getMetrics>>;

export async function getMetrics(now = new Date()) {
  const startOfMonth = jakartaMonthStart(now);
  const startOfPrev = jakartaMonthStart(now, -1);
  const startOfToday = new Date(`${jakartaToday(now)}T00:00:00.000Z`);
  const startOfTomorrow = new Date(startOfToday.getTime() + 86_400_000);
  const timeNow = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);

  const [
    totalBooking,
    prevBooking,
    revenue,
    prevRevenue,
    newInquiry,
    prevInquiry,
    completed,
    outstanding,
    todaySessions,
  ] = await Promise.all([
    prisma.booking.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.booking.count({ where: { createdAt: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.payment.aggregate({ _sum: { jumlah: true }, where: { tanggal: { gte: startOfMonth } } }),
    prisma.payment.aggregate({ _sum: { jumlah: true }, where: { tanggal: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.message.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.message.count({ where: { createdAt: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.booking.count({ where: { status: "COMPLETED", updatedAt: { gte: startOfMonth } } }),
    prisma.booking.aggregate({
      _sum: { total: true },
      where: { status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
    }),
    prisma.booking.count({ where: { tanggal: { gte: startOfToday, lt: startOfTomorrow } } }),
  ]);

  const revenueSum = revenue._sum.jumlah ?? 0;
  const prevRevenueSum = prevRevenue._sum.jumlah ?? 0;
  const conversion = totalBooking === 0 ? 0 : Math.round((completed / totalBooking) * 1000) / 10;

  return {
    totalBooking,
    totalBookingTrend: trend(totalBooking, prevBooking),
    revenue: revenueSum,
    revenueTrend: trend(revenueSum, prevRevenueSum),
    newInquiry,
    newInquiryTrend: trend(newInquiry, prevInquiry),
    conversion,
    outstanding: outstanding._sum.total ?? 0,
    todaySessions,
    // 12-month series for the overview chart.
    series: await monthlySeries(now),
    upcoming: await prisma.booking.findMany({
      where: {
        status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] },
        OR: [
          { tanggal: { gt: startOfToday } },
          { tanggal: startOfToday, waktu: { gte: timeNow } },
        ],
      },
      orderBy: [{ tanggal: "asc" }, { waktu: "asc" }],
      take: 3,
    }),
    recent: await prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    todos: await todos(),
  };
}

function trend(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 1000) / 10;
}

const monthShort = new Intl.DateTimeFormat("id-ID", { month: "short", timeZone: "Asia/Jakarta" });

async function monthlySeries(now: Date) {
  const start = jakartaMonthStart(now, -11);
  const [payments, bookings] = await Promise.all([
    prisma.payment.findMany({ where: { tanggal: { gte: start } }, select: { tanggal: true, jumlah: true } }),
    prisma.booking.findMany({ where: { createdAt: { gte: start } }, select: { createdAt: true, total: true } }),
  ]);

  return Array.from({ length: 12 }, (_, index) => {
    const from = jakartaMonthStart(now, index - 11);
    const to = jakartaMonthStart(now, index - 10);
    const inMonth = (value: Date) => value >= from && value < to;
    return {
      label: monthShort.format(from),
      pendapatan: payments.filter((row) => inMonth(row.tanggal)).reduce((sum, row) => sum + row.jumlah, 0),
      pengeluaran: bookings
        .filter((row) => inMonth(row.createdAt))
        .reduce((sum, row) => sum + Math.round(row.total * 0.15), 0),
    };
  });
}

async function todos() {
  const now = new Date();
  const stale = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const [unanswered, pending, overdueInvoices] = await Promise.all([
    prisma.message.count({ where: { status: "NEW", createdAt: { lt: stale } } }),
    prisma.booking.count({ where: { status: "PENDING" } }),
    prisma.invoice.count({ where: { status: { in: ["SENT", "OVERDUE"] }, jatuhTempo: { lt: now } } }),
  ]);

  return [
    { id: "inquiry", label: "Balas inquiry lebih dari 24 jam", count: unanswered, href: "/dashboard/inbox" },
    { id: "pending", label: "Booking menunggu konfirmasi", count: pending, href: "/dashboard/bookings" },
    { id: "invoice", label: "Invoice lewat jatuh tempo", count: overdueInvoices, href: "/dashboard/payments" },
  ].filter((item) => item.count > 0);
}
