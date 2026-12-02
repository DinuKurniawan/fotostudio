"use server";

import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth/session";
import {
  DateBlockedError,
  SLOT_TX_OPTIONS,
  busySlots,
  isDateBlocked,
  isSlotConflict,
  nextKode,
  slotLockKey,
} from "@/lib/booking-store";
import { ROOMS, occupiedStarts, packageDuration } from "@/lib/booking";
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
  const paketId = PACKAGES.find((pkg) => pkg.nama === paketNama)?.id ?? "manual";
  const wanted = occupiedStarts(waktu, packageDuration(paketId, paketNama));
  const slotTaken = new Error(`Slot ${waktu} di ${ruang} sudah terisi.`);

  let booking: { id: string; kode: string } | null = null;
  let slotBlocked = false;
  for (let attempt = 0; attempt < 3 && !booking; attempt += 1) {
    const kode = await nextKode(prisma);
    try {
      const created = await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotLockKey(tanggalRaw, ruang)})::bigint)`;
        const busy = await busySlots(tx, tanggalRaw, ruang);
        if (wanted.some((start) => busy.has(start))) return null;
        if (await isDateBlocked(tx, tanggalRaw)) throw new DateBlockedError();

        const client = await tx.client.upsert({
          where: { email },
          update: { nama, whatsapp },
          create: { nama, email, whatsapp },
        });

        return tx.booking.create({
          data: {
            kode,
            clientId: client.id,
            nama,
            email,
            whatsapp,
            paketId,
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
      }, SLOT_TX_OPTIONS);

      if (!created) {
        slotBlocked = true;
        break;
      }
      booking = created;
    } catch (error) {
      if (error instanceof DateBlockedError) throw new Error(`Tanggal ${tanggalRaw} diblokir studio.`);
      if (isSlotConflict(error)) throw slotTaken;
      if ((error as { code?: string }).code !== "P2002") throw error;
    }
  }
  if (!booking) {
    if (slotBlocked) throw slotTaken;
    throw new Error("Gagal membuat nomor booking. Coba lagi.");
  }

  await log("Buat booking manual", "Booking", booking.id, booking.id);
  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard");
  return booking.kode;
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
  await prisma.message.update({ where: { id }, data: { status, repliedAt: status === "REPLIED" ? new Date() : null } });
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
    updateTag("public-content");
    revalidatePath("/dashboard/manage/testimoni");
    return;
  }
  throw new Error("Tidak punya akses");
}

export async function toggleHomepageReview(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "EDITOR" && user.role !== "OWNER") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  const current = await prisma.testimonial.findUnique({ where: { id }, select: { tampilDiHome: true } });
  if (!current) throw new Error("Ulasan tidak ditemukan");
  await prisma.testimonial.update({
    where: { id },
    data: { tampilDiHome: !current.tampilDiHome },
  });
  updateTag("public-content");
  revalidatePath("/dashboard/manage/testimoni");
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

  // Queue behind every booking already writing to this date (bookings take the
  // same room-day locks), then write the block and cancel under those locks so
  // no session can land on the date after the block is committed.
  const aktif = await prisma.$transaction(async (tx) => {
    for (const room of ROOMS) {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotLockKey(tanggal, room.id)})::bigint)`;
    }

    await tx.blockedDate.upsert({
      where: { tanggal: date },
      update: { alasan },
      create: { tanggal: date, alasan },
    });

    // Policy: blocking a date cancels the sessions still on it.
    const rows = await tx.booking.findMany({
      where: { tanggal: date, status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
      select: { id: true, kode: true, nama: true },
    });
    if (rows.length > 0) {
      await tx.booking.updateMany({
        where: { id: { in: rows.map((row) => row.id) } },
        data: { status: "CANCELLED" },
      });
      await tx.activityLog.createMany({
        data: rows.map((row) => ({
          actorId: user.id,
          actorNama: user.name,
          aksi: "Dibatalkan otomatis: tanggal diblokir",
          entitas: "Booking",
          entitasId: row.id,
          bookingId: row.id,
        })),
      });
    }
    return rows;
  }, SLOT_TX_OPTIONS);

  await log(`Blokir tanggal ${tanggal}`, "BlockedDate", tanggal);

  if (aktif.length > 0) {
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
  const block = await prisma.blockedDate.delete({ where: { id } });
  await log(`Buka blokir tanggal ${block.tanggal.toISOString().slice(0, 10)}`, "BlockedDate", id);
  revalidatePath("/dashboard/calendar");
}
