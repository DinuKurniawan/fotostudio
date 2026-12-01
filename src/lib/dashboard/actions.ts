"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import { PACKAGES } from "@/lib/packages";
import { notifyStudio } from "@/lib/notify";
import { jakartaToday } from "./format";
import type { BookingStatus, PaymentMethod } from "@/generated/prisma/enums";

/** Server actions for the dashboard. Each one re-reads the session, because a
 *  Server Action is a public endpoint (next/dist/docs/…/authentication.md). */

async function log(aksi: string, entitas: string, entitasId: string, bookingId?: string) {
  const user = await requireUser();
  await prisma.activityLog.create({
    data: { actorId: user.id, actorNama: user.name, aksi, entitas, entitasId, bookingId },
  });
}

/** @db.Date columns store UTC midnight; a Jakarta offset would shift the day back. */
function dateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Tanggal tidak valid");
  }
  return date;
}

const BOOKING_FLOW: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: ["REFUNDED"],
  CANCELLED: [],
  REJECTED: [],
  REFUNDED: [],
};

/** Every export of a "use server" module must be async, so the transition map
 *  lives in the client-side format module instead. */

export async function setBookingStatus(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const kode = String(formData.get("kode") ?? "");
  const next = String(formData.get("status") ?? "") as BookingStatus;
  const booking = await prisma.booking.findUnique({ where: { kode } });
  if (!booking) throw new Error("Booking tidak ditemukan");
  if (!BOOKING_FLOW[booking.status].includes(next)) throw new Error("Transisi status tidak valid");

  await prisma.booking.update({
    where: { id: booking.id },
    data: { status: next, paymentStatus: next === "REFUNDED" ? "REFUNDED" : undefined },
  });
  if (next === "REFUNDED") {
    await prisma.invoice.updateMany({
      where: { bookingId: booking.id, status: { not: "VOID" } },
      data: { status: "VOID" },
    });
    revalidatePath("/dashboard/payments");
  }
  await log(`Ubah status ke ${next}`, "Booking", booking.id, booking.id);
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard");
}

export async function recordPayment(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const kode = String(formData.get("kode") ?? "");
  const jumlah = Number(formData.get("jumlah"));
  const metode = (String(formData.get("metode") ?? "TRANSFER") || "TRANSFER") as PaymentMethod;
  const catatan = String(formData.get("catatan") ?? "").trim() || null;
  const buktiRaw = String(formData.get("buktiUrl") ?? "").trim();
  let buktiUrl: string | null = null;
  if (buktiRaw) {
    try {
      const parsed = new URL(buktiRaw);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error();
      buktiUrl = parsed.toString();
    } catch {
      throw new Error("Tautan bukti harus URL http(s) yang valid");
    }
  }

  if (!Number.isFinite(jumlah) || jumlah <= 0) throw new Error("Jumlah pembayaran tidak valid");

  const booking = await prisma.booking.findUnique({ where: { kode }, include: { payments: true } });
  if (!booking) throw new Error("Booking tidak ditemukan");

  const paid = booking.payments.reduce((sum, payment) => sum + payment.jumlah, 0) + jumlah;
  const paymentStatus = paid >= booking.total ? "PAID" : paid > 0 ? "DP_PAID" : "UNPAID";

  await prisma.payment.create({ data: { bookingId: booking.id, jumlah, metode, catatan, buktiUrl } });
  await prisma.booking.update({ where: { id: booking.id }, data: { paymentStatus } });
  const invoice = await prisma.invoice.findUnique({ where: { bookingId: booking.id }, select: { status: true } });
  if (invoice && invoice.status !== "VOID") {
    await prisma.invoice.update({
      where: { bookingId: booking.id },
      data: { terbayar: paid, status: paid >= booking.total ? "PAID" : "SENT" },
    });
  }
  await log(`Catat pembayaran ${new Intl.NumberFormat("id-ID").format(jumlah)}`, "Payment", booking.id, booking.id);
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard/payments");
}

export async function createManualBooking(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const nama = String(formData.get("nama") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const paketNama = String(formData.get("paketNama") ?? "").trim();
  const kategori = String(formData.get("kategori") ?? "studio");
  const tanggalRaw = String(formData.get("tanggal") ?? "");
  const waktu = String(formData.get("waktu") ?? "10:00");
  const ruang = String(formData.get("ruang") ?? "studio-a");
  const total = Number(formData.get("total") ?? 0);
  const jumlahOrang = Number(formData.get("jumlahOrang") ?? 2);

  if (!nama || !email || !paketNama || !tanggalRaw) throw new Error("Lengkapi nama, email, paket, dan tanggal");
  if (!Number.isFinite(total) || total < 0) throw new Error("Total tidak valid");
  const tanggal = dateOnly(tanggalRaw);

  const dp = Math.round(total * 0.3);
  const last = await prisma.booking.findFirst({ orderBy: { kode: "desc" }, select: { kode: true } });
  const lastNumber = Number(last?.kode.replace(/\D/g, "") ?? 0);
  const kode = `BKG-${String(lastNumber + 1).padStart(6, "0")}`;

  const client = await prisma.client.upsert({
    where: { email },
    update: { nama, whatsapp },
    create: { nama, email, whatsapp },
  });

  const booking = await prisma.booking.create({
    data: {
      kode,
      clientId: client.id,
      nama,
      email,
      whatsapp,
      paketId: PACKAGES.find((pkg) => pkg.nama === paketNama)?.id ?? "manual",
      paketNama,
      kategori,
      tanggal,
      waktu,
      ruang,
      jumlahOrang: Number.isFinite(jumlahOrang) ? jumlahOrang : 2,
      total,
      dp,
      catatan: String(formData.get("catatan") ?? "").trim() || null,
    },
  });

  await log("Buat booking manual", "Booking", booking.id, booking.id);
  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard");
  return kode;
}

export async function createInvoice(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const kode = String(formData.get("kode") ?? "");
  const booking = await prisma.booking.findUnique({
    where: { kode },
    include: { invoice: true, payments: true },
  });
  if (!booking) throw new Error("Booking tidak ditemukan");
  if (booking.invoice) throw new Error(`Invoice ${booking.invoice.nomor} sudah ada`);
  if (booking.status === "CANCELLED" || booking.status === "REJECTED" || booking.status === "REFUNDED") {
    throw new Error("Booking tidak bisa ditagih");
  }

  const [year, month] = jakartaToday().split("-") as [string, string];
  const prefix = `INV-${year}${month}-`;
  const last = await prisma.invoice.findFirst({
    where: { nomor: { startsWith: prefix } },
    orderBy: { nomor: "desc" },
    select: { nomor: true },
  });
  const nomor = `${prefix}${String(Number(last?.nomor.slice(prefix.length) ?? 0) + 1).padStart(4, "0")}`;
  const paid = booking.payments.reduce((sum, payment) => sum + payment.jumlah, 0);
  const invoice = await prisma.invoice.create({
    data: {
      nomor,
      bookingId: booking.id,
      total: booking.total,
      terbayar: paid,
      jatuhTempo: new Date(Date.now() + 7 * 86_400_000),
      status: paid >= booking.total ? "PAID" : "SENT",
    },
  });
  await log(`Buat invoice ${nomor}`, "Invoice", invoice.id, booking.id);
  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard");
  return nomor;
}

export async function markMessage(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "ARCHIVED");
  if (status !== "NEW" && status !== "REPLIED" && status !== "ARCHIVED") throw new Error("Status tidak valid");
  await prisma.message.update({ where: { id }, data: { status, repliedAt: status === "REPLIED" ? new Date() : undefined } });
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard", "layout");
}

export async function moderateTestimonial(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR" || user.role === "OWNER") {
    const id = String(formData.get("id") ?? "");
    const status = String(formData.get("status") ?? "APPROVED");
    if (status !== "PENDING" && status !== "APPROVED" && status !== "HIDDEN") throw new Error("Status tidak valid");
    await prisma.testimonial.update({ where: { id }, data: { status } });
    revalidatePath("/dashboard/manage/testimoni");
    return;
  }
  throw new Error("Tidak punya akses");
}

export async function toggleUserActive(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "OWNER") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  if (id === user.id) throw new Error("Tidak bisa menonaktifkan akun sendiri");
  const target = await prisma.user.findUnique({ where: { id }, select: { isActive: true } });
  if (!target) throw new Error("Pengguna tidak ditemukan");
  await prisma.user.update({ where: { id }, data: { isActive: !target.isActive } });
  await log(target.isActive ? "Nonaktifkan pengguna" : "Aktifkan pengguna", "User", id);
  revalidatePath("/dashboard/settings");
}

export async function blockDate(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const tanggal = String(formData.get("tanggal") ?? "");
  const alasan = String(formData.get("alasan") ?? "").trim();
  if (!tanggal || !alasan) throw new Error("Tanggal dan alasan wajib diisi");
  const date = dateOnly(tanggal);
  await prisma.blockedDate.upsert({
    where: { tanggal: date },
    update: { alasan },
    create: { tanggal: date, alasan },
  });
  await log(`Blokir tanggal ${tanggal}`, "BlockedDate", tanggal);

  // Policy: blocking a date cancels the sessions still on it.
  const aktif = await prisma.booking.findMany({
    where: { tanggal: date, status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
    select: { id: true, kode: true, nama: true },
  });
  if (aktif.length > 0) {
    await prisma.$transaction([
      prisma.booking.updateMany({
        where: { id: { in: aktif.map((row) => row.id) } },
        data: { status: "CANCELLED" },
      }),
      prisma.activityLog.createMany({
        data: aktif.map((row) => ({
          actorId: user.id,
          actorNama: user.name,
          aksi: "Dibatalkan otomatis: tanggal diblokir",
          entitas: "Booking",
          entitasId: row.id,
          bookingId: row.id,
        })),
      }),
    ]);
    await notifyStudio(
      `${aktif.length} booking dibatalkan karena tanggal ${tanggal} diblokir: ${aktif
        .map((row) => `${row.kode} (${row.nama})`)
        .join(", ")}.`,
    );
  }

  revalidatePath("/dashboard/calendar");
  revalidatePath("/dashboard/bookings");
  return aktif.length;
}

export async function unblockDate(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  await prisma.blockedDate.delete({ where: { id } });
  revalidatePath("/dashboard/calendar");
}
