import "server-only";

import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser, type SessionUser } from "@/lib/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import type { BookingStatus, InvoiceStatus, PaymentStatus, UserRole } from "@/generated/prisma/enums";
import { getNotificationPreferences } from "@/lib/settings-store";
import { contentKeys } from "@/lib/content";
import { STUDIO_KEY, emptyStudioData, parseStudioData } from "@/lib/studio";
import { BOOKING_PAGE_SIZE, type BookingFilters } from "./booking-filters";
import { CLIENT_PAGE_SIZE, type ClientFilters } from "./client-filters";
import { INVOICE_PAGE_SIZE, type InvoiceFilters } from "./invoice-filters";
import { INBOX_PAGE_SIZE, type InboxFilters, type InboxStatus } from "./inbox-filters";
import { waKey } from "./client-merge";
import { invoiceAging, effectiveInvoiceStatus } from "./receivables";
import { jakartaMonthStart, jakartaToday, formatDate, rp } from "./format";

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

/** A day-only URL value as the UTC midnight stored in a @db.Date column. */
function dateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? new Date(0) : date;
}

/** Filters shared by the list, the pagination count, and the CSV export. */
function bookingWhere(filters: BookingFilters, now: Date): Prisma.BookingWhereInput {
  const and: Prisma.BookingWhereInput[] = [];

  if (filters.q) {
    const contains = { contains: filters.q, mode: "insensitive" as const };
    and.push({
      OR: [
        { kode: contains },
        { nama: contains },
        { email: contains },
        { whatsapp: { contains: filters.q } },
        { paketNama: contains },
        { catatan: contains },
        { invoice: { nomor: contains } },
      ],
    });
  }
  if (filters.status) and.push({ status: filters.status as BookingStatus });
  if (filters.bayar) and.push({ paymentStatus: filters.bayar as PaymentStatus });
  if (filters.kategori) and.push({ kategori: filters.kategori });
  if (filters.ruang) and.push({ ruang: filters.ruang });
  if (filters.dari) and.push({ tanggal: { gte: dateOnly(filters.dari) } });
  if (filters.sampai) and.push({ tanggal: { lte: dateOnly(filters.sampai) } });
  if (filters.tagihan === "tanpa") and.push({ invoice: { is: null } });
  if (filters.tagihan === "telat") {
    and.push({
      invoice: {
        is: { status: { in: ["SENT", "OVERDUE"] }, jatuhTempo: { lt: now } },
      },
    });
  }
  if (filters.tagihan === "aktif") {
    and.push({ invoice: { is: { status: { notIn: ["PAID", "VOID"] } } } });
  }

  return and.length > 0 ? { AND: and } : {};
}

function bookingOrder(filters: BookingFilters): Prisma.BookingOrderByWithRelationInput[] {
  const primary = { [filters.urut]: filters.arah } as Prisma.BookingOrderByWithRelationInput;
  return filters.urut === "createdAt" ? [primary] : [primary, { createdAt: "desc" }];
}

const bookingListSelect = {
  id: true,
  kode: true,
  nama: true,
  email: true,
  whatsapp: true,
  paketNama: true,
  kategori: true,
  tanggal: true,
  waktu: true,
  ruang: true,
  total: true,
  status: true,
  paymentStatus: true,
  createdAt: true,
  invoice: { select: { id: true, nomor: true, status: true, jatuhTempo: true } },
} satisfies Prisma.BookingSelect;

export type BookingListItem = {
  id: string;
  kode: string;
  nama: string;
  email: string;
  whatsapp: string;
  paketNama: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  ruang: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  invoice: { id: string; nomor: string; status: string; jatuhTempo: string } | null;
};

type BookingListRow = Prisma.BookingGetPayload<{ select: typeof bookingListSelect }>;

function toListItem(row: BookingListRow, now: Date): BookingListItem {
  const overdue =
    row.invoice &&
    row.invoice.status !== "PAID" &&
    row.invoice.status !== "VOID" &&
    row.invoice.jatuhTempo < now;

  return {
    id: row.id,
    kode: row.kode,
    nama: row.nama,
    email: row.email,
    whatsapp: row.whatsapp,
    paketNama: row.paketNama,
    kategori: row.kategori,
    tanggal: row.tanggal.toISOString().slice(0, 10),
    waktu: row.waktu,
    ruang: row.ruang,
    total: row.total,
    status: row.status,
    paymentStatus: row.paymentStatus,
    createdAt: row.createdAt.toISOString(),
    invoice: row.invoice
      ? {
          id: row.invoice.id,
          nomor: row.invoice.nomor,
          status: overdue ? "OVERDUE" : row.invoice.status,
          jatuhTempo: row.invoice.jatuhTempo.toISOString(),
        }
      : null,
  };
}

export async function listBookings(filters: BookingFilters, now = new Date()) {
  const where = bookingWhere(filters, now);

  const [total, statusRows, sums, paid] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.booking.aggregate({ where, _sum: { total: true, dp: true } }),
    prisma.payment.aggregate({ where: { booking: where }, _sum: { jumlah: true } }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / BOOKING_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const rows = await prisma.booking.findMany({
    where,
    orderBy: bookingOrder(filters),
    skip: (page - 1) * BOOKING_PAGE_SIZE,
    take: BOOKING_PAGE_SIZE,
    select: bookingListSelect,
  });

  const counts: Record<string, number> = { ALL: 0 };
  let all = 0;
  for (const row of statusRows) {
    counts[row.status] = row._count._all;
    all += row._count._all;
  }
  counts.ALL = all;

  const value = sums._sum.total ?? 0;
  const paidSum = paid._sum.jumlah ?? 0;

  return {
    rows: rows.map((row) => toListItem(row, now)),
    total,
    counts,
    page,
    pageCount,
    summary: {
      count: total,
      value,
      dp: sums._sum.dp ?? 0,
      paid: paidSum,
      outstanding: Math.max(0, value - paidSum),
    },
  };
}

/** Every row matching the filters, used by the CSV export (no pagination). */
export async function listBookingsForExport(filters: BookingFilters, now = new Date()) {
  const rows = await prisma.booking.findMany({
    where: bookingWhere(filters, now),
    orderBy: bookingOrder(filters),
    take: 5_000,
    select: bookingListSelect,
  });
  return rows.map((row) => toListItem(row, now));
}

/** One month of sessions; cancelled/rejected never hold a slot. */
export async function listCalendarBookings(start: Date, end: Date) {
  return prisma.booking.findMany({
    where: { status: { notIn: ["CANCELLED", "REJECTED"] }, tanggal: { gte: start, lt: end } },
    orderBy: [{ tanggal: "asc" }, { waktu: "asc" }],
    take: 2_000,
    select: {
      kode: true,
      tanggal: true,
      waktu: true,
      nama: true,
      kategori: true,
      ruang: true,
      status: true,
      paketId: true,
      paketNama: true,
    },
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

/** One page of clients (newest activity first) plus the match total. */
export async function listClients(filters: ClientFilters = { q: "", page: 1 }) {
  const where: Prisma.ClientWhereInput = filters.q
    ? {
        OR: [
          { nama: { contains: filters.q, mode: "insensitive" } },
          { email: { contains: filters.q, mode: "insensitive" } },
          { whatsapp: { contains: filters.q } },
        ],
      }
    : {};

  const total = await prisma.client.count({ where });
  const pages = Math.max(1, Math.ceil(total / CLIENT_PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  const clients = await prisma.client.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { bookings: true } },
      // One page only: enough to derive total paid and the latest booking
      // without a per-card follow-up query.
      bookings: { select: { tanggal: true, payments: { select: { jumlah: true } } } },
    },
    skip: (page - 1) * CLIENT_PAGE_SIZE,
    take: CLIENT_PAGE_SIZE,
  });

  return { clients, total, page, pages };
}

/** Recent history for the page; money totals come from aggregate queries so
 *  they stay correct when a client has more bookings than the preview shows. */
export async function getClient(id: string, status?: BookingStatus) {
  const client = await prisma.client.findUnique({
    where: { id },
    include: {
      bookings: {
        where: status ? { status } : undefined,
        orderBy: { tanggal: "desc" },
        take: 50,
      },
      _count: { select: { bookings: true } },
    },
  });
  if (!client) return null;

  const [payments, byStatus] = await Promise.all([
    prisma.payment.aggregate({ where: { booking: { clientId: id } }, _sum: { jumlah: true } }),
    prisma.booking.groupBy({
      by: ["status"],
      where: { clientId: id },
      _count: { _all: true },
    }),
  ]);

  const counts = Object.fromEntries(byStatus.map((row) => [row.status, row._count._all]));

  return {
    ...client,
    stats: { paid: payments._sum.jumlah ?? 0, completed: counts.COMPLETED ?? 0, counts },
  };
}

/** Possible duplicates of one client: same WhatsApp digits or same name.
 *  No unique key exists in the schema, so this is a suggestion list only.
 *  ponytail: capped at the 500 most recently active clients; move to a
 *  normalised whatsapp column if the studio outgrows that. */
export async function findClientDuplicates(client: { id: string; nama: string; whatsapp: string }) {
  const others = await prisma.client.findMany({
    where: { id: { not: client.id } },
    select: { id: true, nama: true, email: true, whatsapp: true },
    orderBy: { updatedAt: "desc" },
    take: 500,
  });
  const key = waKey(client.whatsapp);
  const nama = client.nama.trim().toLowerCase();
  return others.filter(
    (other) =>
      (key.length >= 6 && waKey(other.whatsapp) === key) || other.nama.trim().toLowerCase() === nama,
  );
}

/** One page of messages plus honest totals per tab. The old fixed `take: 100`
 *  silently hid everything older. */
export async function listMessages(
  filters: InboxFilters = { q: "", status: "ALL", dari: "", sampai: "", page: 1 },
) {
  const base: Prisma.MessageWhereInput = {};
  if (filters.q) {
    base.OR = [
      { nama: { contains: filters.q, mode: "insensitive" } },
      { email: { contains: filters.q, mode: "insensitive" } },
      { subjek: { contains: filters.q, mode: "insensitive" } },
      { pesan: { contains: filters.q, mode: "insensitive" } },
    ];
  }
  if (filters.dari || filters.sampai) {
    base.createdAt = {
      ...(filters.dari ? { gte: new Date(`${filters.dari}T00:00:00+07:00`) } : {}),
      ...(filters.sampai
        ? { lt: new Date(new Date(`${filters.sampai}T00:00:00+07:00`).getTime() + 86_400_000) }
        : {}),
    };
  }

  const where: Prisma.MessageWhereInput =
    filters.status === "ALL" ? base : { ...base, status: filters.status };

  const [total, grouped] = await Promise.all([
    prisma.message.count({ where }),
    prisma.message.groupBy({ by: ["status"], where: base, _count: { _all: true } }),
  ]);

  const counts: Record<InboxStatus, number> = {
    ALL: 0,
    NEW: 0,
    READ: 0,
    REPLIED: 0,
    ARCHIVED: 0,
    SPAM: 0,
  };
  for (const row of grouped) {
    counts[row.status] = row._count._all;
    counts.ALL += row._count._all;
  }

  const pages = Math.max(1, Math.ceil(total / INBOX_PAGE_SIZE));
  const page = Math.min(filters.page, pages);

  const messages = await prisma.message.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * INBOX_PAGE_SIZE,
    take: INBOX_PAGE_SIZE,
    select: {
      id: true,
      nama: true,
      email: true,
      subjek: true,
      pesan: true,
      status: true,
      priority: true,
      starred: true,
      spamAt: true,
      internalNote: true,
      assignedTo: { select: { id: true, name: true } },
      replies: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, actorNama: true, body: true, createdAt: true },
      },
      attachments: {
        select: { id: true, fileName: true, contentType: true, size: true },
      },
      createdAt: true,
      repliedAt: true,
    },
  });

  return { messages, counts, total, page, pages };
}

/** Deep-linked message; kept separate so it can live outside the current page
 *  or even outside the active tab. */
export async function getMessage(id: string) {
  return prisma.message.findUnique({
    where: { id },
    select: {
      id: true,
      nama: true,
      email: true,
      subjek: true,
      pesan: true,
      status: true,
      priority: true,
      starred: true,
      spamAt: true,
      internalNote: true,
      assignedTo: { select: { id: true, name: true } },
      replies: {
        orderBy: { createdAt: "desc" },
        take: 20,
        select: { id: true, actorNama: true, body: true, createdAt: true },
      },
      attachments: {
        select: { id: true, fileName: true, contentType: true, size: true },
      },
      createdAt: true,
      repliedAt: true,
    },
  });
}

/** Active OWNER/STAFF accounts that can own an inquiry. Editors never see the
 *  inbox, so assigning to them would create dead work. */
export async function listMessageAssignees() {
  return prisma.user.findMany({
    where: { isActive: true, role: { in: ["OWNER", "STAFF"] } },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

/** Lower-cased email → blocked flag for the current page. */
export async function blockedEmails(emails: string[]) {
  const normalized = [...new Set(emails.map((email) => email.trim().toLowerCase()).filter(Boolean))];
  if (normalized.length === 0) return {} as Record<string, boolean>;
  const rows = await prisma.blockedSender.findMany({
    where: { email: { in: normalized } },
    select: { email: true },
  });
  return Object.fromEntries(rows.map((row) => [row.email, true]));
}

/** Email → client id for the current page, so the detail can link to the CRM
 *  record without a query per row. */
export async function clientIdsByEmail(emails: string[]) {
  if (emails.length === 0) return {} as Record<string, string>;
  const rows = await prisma.client.findMany({
    where: { email: { in: emails, mode: "insensitive" } },
    select: { id: true, email: true },
  });
  return Object.fromEntries(rows.map((row) => [row.email.toLowerCase(), row.id]));
}

export async function listTestimonials() {
  return prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } });
}

export async function listPortfolioPhotos() {
  return prisma.photo.findMany({
    orderBy: { createdAt: "desc" },
    take: 500,
    select: {
      id: true,
      src: true,
      alt: true,
      caption: true,
      createdAt: true,
      gallery: { select: { id: true, judul: true, status: true } },
    },
  });
}

export type ManageOverview = {
  galleries: { total: number; draft: number; published: number; latest: Date | null };
  posts: { total: number; draft: number; scheduled: number; published: number; latest: Date | null };
  packages: { total: number; visible: number; latest: Date | null };
  categories: { total: number; visible: number; latest: Date | null };
  studio: { total: number; latest: Date | null };
  testimonials: { total: number; pending: number; latest: Date | null };
  jobs: { total: number; open: number; latest: Date | null };
  applicants: { total: number; screening: number; latest: Date | null };
  settings: {
    home: Date | null;
    about: Date | null;
    site: Date | null;
    faq: Date | null;
    terms: Date | null;
    privacy: Date | null;
    studio: Date | null;
  };
};

function latestDate(values: Array<Date | null | undefined>): Date | null {
  let latest: Date | null = null;
  for (const value of values) {
    if (value && (!latest || value > latest)) latest = value;
  }
  return latest;
}

/** One read for the Manage overview cards: counts, attention badges, and the
 *  last-saved timestamp of each section. */
export async function getManageOverview(): Promise<ManageOverview> {
  const [galleryGroups, postGroups, testimonialGroups, jobGroups, applicantGroups, packageGroups, categoryGroups, settingRows] =
    await Promise.all([
      prisma.gallery.groupBy({ by: ["status"], _count: { _all: true }, _max: { updatedAt: true } }),
      prisma.post.groupBy({ by: ["status"], _count: { _all: true }, _max: { updatedAt: true } }),
      prisma.testimonial.groupBy({ by: ["status"], _count: { _all: true }, _max: { createdAt: true } }),
      prisma.job.groupBy({ by: ["status"], _count: { _all: true }, _max: { createdAt: true } }),
      prisma.applicant.groupBy({ by: ["status"], _count: { _all: true }, _max: { createdAt: true } }),
      prisma.package.groupBy({ by: ["tampil"], _count: { _all: true }, _max: { updatedAt: true } }),
      prisma.category.groupBy({ by: ["tampil"], _count: { _all: true }, _max: { updatedAt: true } }),
      prisma.siteSetting.findMany({
        where: {
          key: {
            in: [
              contentKeys.home,
              contentKeys.about,
              contentKeys.site,
              contentKeys.faq,
              contentKeys.terms,
              contentKeys.privacy,
              STUDIO_KEY,
            ],
          },
        },
        select: { key: true, value: true, updatedAt: true },
      }),
    ]);

  const total = <T extends { _count: { _all: number } }>(groups: T[]) =>
    groups.reduce((sum, group) => sum + group._count._all, 0);
  const statusCount = (groups: Array<{ status: string; _count: { _all: number } }>, status: string) =>
    groups.find((group) => group.status === status)?._count._all ?? 0;
  const boolCount = (groups: Array<{ tampil: boolean; _count: { _all: number } }>, tampil: boolean) =>
    groups.find((group) => group.tampil === tampil)?._count._all ?? 0;

  const setting = new Map(settingRows.map((row) => [row.key, row.updatedAt]));
  const studioRow = settingRows.find((row) => row.key === STUDIO_KEY);
  const studioData = studioRow ? parseStudioData(studioRow.value) : emptyStudioData();
  const studioTotal = studioData.ruang.length + studioData.tema.length + studioData.properti.length + studioData.peralatan.length;

  return {
    galleries: {
      total: total(galleryGroups),
      draft: statusCount(galleryGroups, "DRAFT"),
      published: statusCount(galleryGroups, "PUBLISHED"),
      latest: latestDate(galleryGroups.map((group) => group._max.updatedAt)),
    },
    posts: {
      total: total(postGroups),
      draft: statusCount(postGroups, "DRAFT"),
      scheduled: statusCount(postGroups, "SCHEDULED"),
      published: statusCount(postGroups, "PUBLISHED"),
      latest: latestDate(postGroups.map((group) => group._max.updatedAt)),
    },
    packages: {
      total: total(packageGroups),
      visible: boolCount(packageGroups, true),
      latest: latestDate(packageGroups.map((group) => group._max.updatedAt)),
    },
    categories: {
      total: total(categoryGroups),
      visible: boolCount(categoryGroups, true),
      latest: latestDate(categoryGroups.map((group) => group._max.updatedAt)),
    },
    studio: {
      total: studioTotal,
      latest: setting.get(STUDIO_KEY) ?? null,
    },
    testimonials: {
      total: total(testimonialGroups),
      pending: statusCount(testimonialGroups, "PENDING"),
      latest: latestDate(testimonialGroups.map((group) => group._max.createdAt)),
    },
    jobs: {
      total: total(jobGroups),
      open: statusCount(jobGroups, "OPEN"),
      latest: latestDate(jobGroups.map((group) => group._max.createdAt)),
    },
    applicants: {
      total: total(applicantGroups),
      screening: statusCount(applicantGroups, "SCREENING"),
      latest: latestDate(applicantGroups.map((group) => group._max.createdAt)),
    },
    settings: {
      home: setting.get(contentKeys.home) ?? null,
      about: setting.get(contentKeys.about) ?? null,
      site: setting.get(contentKeys.site) ?? null,
      faq: setting.get(contentKeys.faq) ?? null,
      terms: setting.get(contentKeys.terms) ?? null,
      privacy: setting.get(contentKeys.privacy) ?? null,
      studio: setting.get(STUDIO_KEY) ?? null,
    },
  };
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

/** One page of the invoice list, filtered and sorted in SQL. `OVERDUE` is a
 *  read-time state (see `effectiveInvoiceStatus`), so it translates to "SENT and
 *  past due" instead of matching the stored enum. */
export async function listInvoicePage(filters: InvoiceFilters, now = new Date()) {
  const where: Prisma.InvoiceWhereInput = {};
  if (filters.q) {
    const contains = { contains: filters.q, mode: "insensitive" as const };
    where.OR = [
      { nomor: contains },
      { booking: { kode: contains } },
      { booking: { nama: contains } },
    ];
  }
  if (filters.status === "OVERDUE") {
    where.status = "SENT";
    where.jatuhTempo = { lt: now };
  } else if (filters.status === "SENT") {
    // The tab promises what the badge shows: a SENT row past its due date reads
    // as OVERDUE, so it never appears under "Terkirim".
    where.status = "SENT";
    where.jatuhTempo = { gte: now };
  } else if (filters.status) {
    where.status = filters.status as InvoiceStatus;
  }

  const total = await prisma.invoice.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / INVOICE_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);

  // A computed key needs the cast: TypeScript widens it to a string index.
  const primary = { [filters.urut]: filters.arah } as Prisma.InvoiceOrderByWithRelationInput;
  const orderBy: Prisma.InvoiceOrderByWithRelationInput[] = [primary, { createdAt: "desc" }];

  const rows = await prisma.invoice.findMany({
    where,
    orderBy,
    skip: (page - 1) * INVOICE_PAGE_SIZE,
    take: INVOICE_PAGE_SIZE,
    select: {
      id: true,
      nomor: true,
      total: true,
      terbayar: true,
      jatuhTempo: true,
      status: true,
      createdAt: true,
      booking: { select: { kode: true, nama: true, email: true } },
    },
  });

  return { rows, total, page, pageCount };
}

/** Every uninvoiced booking plus the true match count, so the page can offer
 *  "Buat invoice" for all of them without an invisible 20-row cut. */
export async function listUninvoicedBookings(limit = 20) {
  const where: Prisma.BookingWhereInput = {
    invoice: null,
    status: { notIn: ["CANCELLED", "REJECTED", "REFUNDED"] },
  };
  const [total, rows] = await Promise.all([
    prisma.booking.count({ where }),
    prisma.booking.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: { kode: true, nama: true, total: true },
      take: limit,
    }),
  ]);
  return { rows, total };
}

/** The invoice plus the booking context a printed document needs. */
export async function getInvoice(id: string) {
  return prisma.invoice.findUnique({
    where: { id },
    include: {
      booking: {
        include: {
          payments: { orderBy: { tanggal: "asc" } },
        },
      },
    },
  });
}

/** Headline receivables figures. Only the fields the buckets need are read,
 *  and PAID/VOID rows are excluded in SQL.
 *  ponytail: 5 000-row cap; swap for a SQL SUM/CASE aggregate if the studio ever
 *  carries more unpaid invoices than that at once. */
export async function getReceivablesSummary(now = new Date()) {
  const [invoiceCount, unpaid] = await Promise.all([
    prisma.invoice.count(),
    prisma.invoice.findMany({
      where: { status: { notIn: ["PAID", "VOID"] } },
      take: 5_000,
      select: { status: true, total: true, terbayar: true, jatuhTempo: true },
    }),
  ]);
  const aging = invoiceAging(unpaid, now);
  const overdueCount = unpaid.filter(
    (invoice) => effectiveInvoiceStatus(invoice.status, invoice.jatuhTempo, now) === "OVERDUE",
  ).length;
  return { invoiceCount, outstanding: aging.total, overdueCount, aging };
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

export type NotificationItem = {
  id: string;
  title: string;
  detail: string;
  href: string;
};

export type NotificationSection = {
  id: "messages" | "bookings" | "invoices" | "payments";
  title: string;
  description: string;
  href: string;
  count: number;
  items: NotificationItem[];
};

/** Actionable items, not an event log: an entry disappears once the underlying
 *  message/booking/invoice is handled. Preferences still hide whole categories. */
export async function listNotifications(
  role: UserRole,
  userId: string,
  now = new Date(),
): Promise<NotificationSection[]> {
  const prefs = await getNotificationPreferences(userId);
  const overdueBefore = now;
  const dayAgo = new Date(now.getTime() - 86_400_000);

  const showMessages = canAccess(role, "inbox") && prefs.messages;
  const showBookings = canAccess(role, "bookings") && prefs.bookings;
  const showPayments = canAccess(role, "payments") && prefs.payments;

  const [
    messageCount,
    messages,
    bookingCount,
    bookings,
    invoiceCount,
    invoices,
    paymentCount,
    payments,
  ] = await Promise.all([
    showMessages ? prisma.message.count({ where: { status: "NEW" } }) : 0,
    showMessages
      ? prisma.message.findMany({
          where: { status: "NEW" },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: { id: true, nama: true, subjek: true },
        })
      : [],
    showBookings ? prisma.booking.count({ where: { status: "PENDING" } }) : 0,
    showBookings
      ? prisma.booking.findMany({
          where: { status: "PENDING" },
          orderBy: [{ tanggal: "asc" }, { waktu: "asc" }],
          take: 5,
          select: { kode: true, nama: true, tanggal: true, waktu: true },
        })
      : [],
    showPayments
      ? prisma.invoice.count({
          where: { status: { in: ["SENT", "OVERDUE"] }, jatuhTempo: { lt: overdueBefore } },
        })
      : 0,
    showPayments
      ? prisma.invoice.findMany({
          where: { status: { in: ["SENT", "OVERDUE"] }, jatuhTempo: { lt: overdueBefore } },
          orderBy: { jatuhTempo: "asc" },
          take: 5,
          select: {
            id: true,
            nomor: true,
            total: true,
            terbayar: true,
            jatuhTempo: true,
            booking: { select: { kode: true, nama: true } },
          },
        })
      : [],
    showPayments ? prisma.payment.count({ where: { createdAt: { gte: dayAgo } } }) : 0,
    showPayments
      ? prisma.payment.findMany({
          where: { createdAt: { gte: dayAgo } },
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            jumlah: true,
            createdAt: true,
            booking: { select: { kode: true, nama: true } },
          },
        })
      : [],
  ]);

  const sections: NotificationSection[] = [
    {
      id: "messages",
      title: "Pesan baru",
      description: "Inquiry yang belum dibalas.",
      href: "/dashboard/inbox",
      count: messageCount,
      items: messages.map((message) => ({
        id: message.id,
        title: message.subjek,
        detail: message.nama,
        href: `/dashboard/inbox?pesan=${message.id}`,
      })),
    },
    {
      id: "bookings",
      title: "Booking menunggu konfirmasi",
      description: "Konfirmasi atau tolak agar klien mendapat kepastian.",
      href: "/dashboard/bookings",
      count: bookingCount,
      items: bookings.map((booking) => ({
        id: booking.kode,
        title: `${booking.kode} · ${booking.nama}`,
        detail: `${formatDate(booking.tanggal)} · ${booking.waktu}`,
        href: `/dashboard/bookings/${booking.kode}`,
      })),
    },
    {
      id: "invoices",
      title: "Invoice lewat jatuh tempo",
      description: "Tagihan yang perlu ditindaklanjuti.",
      href: "/dashboard/payments",
      count: invoiceCount,
      items: invoices.map((invoice) => ({
        id: invoice.id,
        title: `${invoice.nomor} · ${invoice.booking.nama}`,
        detail: `${rp(invoice.total - invoice.terbayar)} · jatuh tempo ${formatDate(invoice.jatuhTempo)}`,
        href: `/dashboard/payments/${invoice.id}`,
      })),
    },
    {
      id: "payments",
      title: "Pembayaran 24 jam terakhir",
      description: "Pembayaran yang baru masuk.",
      href: "/dashboard/payments",
      count: paymentCount,
      items: payments.map((payment) => ({
        id: payment.id,
        title: `${payment.booking.kode} · ${payment.booking.nama}`,
        detail: `${rp(payment.jumlah)} · ${formatDate(payment.createdAt)}`,
        href: `/dashboard/bookings/${payment.booking.kode}#pembayaran`,
      })),
    },
  ];

  return sections.filter((section) => section.count > 0);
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

export async function listBlockedDates(start: Date, end: Date) {
  return prisma.blockedDate.findMany({
    where: { tanggal: { gte: start, lt: end } },
    orderBy: { tanggal: "asc" },
  });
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
    outstandingRows,
    todaySessions,
    today,
    upcomingCount,
  ] = await Promise.all([
    prisma.booking.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.booking.count({ where: { createdAt: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.payment.aggregate({ _sum: { jumlah: true }, where: { tanggal: { gte: startOfMonth } } }),
    prisma.payment.aggregate({ _sum: { jumlah: true }, where: { tanggal: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.message.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.message.count({ where: { createdAt: { gte: startOfPrev, lt: startOfMonth } } }),
    prisma.booking.count({ where: { status: "COMPLETED", updatedAt: { gte: startOfMonth } } }),
    // Receivables are what is still owed: booking value minus recorded payments.
    prisma.booking.findMany({
      where: { status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
      select: { total: true, payments: { select: { jumlah: true } } },
    }),
    prisma.booking.count({
      where: {
        tanggal: { gte: startOfToday, lt: startOfTomorrow },
        status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED"] },
      },
    }),
    prisma.booking.findMany({
      where: {
        tanggal: { gte: startOfToday, lt: startOfTomorrow },
        status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED"] },
      },
      orderBy: [{ waktu: "asc" }, { kode: "asc" }],
      take: 6,
      select: {
        id: true,
        kode: true,
        nama: true,
        paketNama: true,
        waktu: true,
        ruang: true,
        kategori: true,
        status: true,
      },
    }),
    prisma.booking.count({
      where: {
        status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] },
        OR: [
          { tanggal: { gt: startOfToday } },
          { tanggal: startOfToday, waktu: { gte: timeNow } },
        ],
      },
    }),
  ]);

  const revenueSum = revenue._sum.jumlah ?? 0;
  const prevRevenueSum = prevRevenue._sum.jumlah ?? 0;
  const conversion = totalBooking === 0 ? 0 : Math.round((completed / totalBooking) * 1000) / 10;
  const outstanding = outstandingRows.reduce((sum, booking) => {
    const paid = booking.payments.reduce((paidSum, payment) => paidSum + payment.jumlah, 0);
    return sum + Math.max(0, booking.total - paid);
  }, 0);

  return {
    totalBooking,
    totalBookingTrend: trend(totalBooking, prevBooking),
    revenue: revenueSum,
    revenueTrend: trend(revenueSum, prevRevenueSum),
    newInquiry,
    newInquiryTrend: trend(newInquiry, prevInquiry),
    conversion,
    outstanding,
    todaySessions,
    today,
    upcomingCount,
    // 12-month series for the overview chart.
    series: await monthlyRevenue(now),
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

/** Monthly payments. There is no expense model, so the report deliberately
 *  shows revenue only instead of inventing a cost figure. */
export async function monthlyRevenue(now = new Date()) {
  const start = jakartaMonthStart(now, -11);
  const payments = await prisma.payment.findMany({
    where: { tanggal: { gte: start } },
    select: { tanggal: true, jumlah: true },
  });

  return Array.from({ length: 12 }, (_, index) => {
    const from = jakartaMonthStart(now, index - 11);
    const to = jakartaMonthStart(now, index - 10);
    return {
      label: monthShort.format(from),
      bulan: jakartaToday(from).slice(0, 7),
      pendapatan: payments
        .filter((row) => row.tanggal >= from && row.tanggal < to)
        .reduce((sum, row) => sum + row.jumlah, 0),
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
