"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { CATEGORY_SLUGS, CATEGORY_SLUG_RE } from "@/lib/categories";
import { requireUser } from "@/lib/auth/session";
import { normaliseWa, waSchema } from "@/lib/validation";
import { sendEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site-config";
import { mergeTags, partitionDeletable } from "./client-merge";
import { FINANCE_TX_OPTIONS, recalcFinance } from "./finance";
import {
  DateBlockedError,
  SLOT_TX_OPTIONS,
  busySlots,
  isDateBlocked,
  isSlotConflict,
  nextKode,
  slotLockKey,
} from "@/lib/booking-store";
import { ROOMS, occupiedStarts } from "@/lib/booking";
import { notifyStudio } from "@/lib/notify";
import { formatDate, jakartaToday } from "./format";
import {
  STUDIO_KINDS,
  STUDIO_KIND_LABEL,
  addStudioEntry,
  normaliseStudioPhoto,
  removeStudioEntry,
  reorderStudioEntry,
  replaceStudioEntry,
  studioEquipmentSchema,
  studioPropSchema,
  studioRoomSchema,
  studioSetSchema,
  type StudioItem,
  type StudioKind,
} from "@/lib/studio";
import { mutateStudioData } from "@/lib/studio-store";
import {
  aboutSchema,
  contentKeys,
  faqContentSchema,
  homeSchema,
  legalDocSchema,
  siteProfileSchema,
  type EditableLegalDoc,
} from "@/lib/content";
import { writeContentSetting } from "@/lib/content-store";
import { getBookingSettings, getPaymentSettings } from "@/lib/settings-store";
import { PaymentMethod } from "@/generated/prisma/enums";
import type { BookingStatus } from "@/generated/prisma/enums";

/** Server actions for the dashboard. Each one re-reads the session, because a
 *  Server Action is a public endpoint (next/dist/docs/…/authentication.md). */

async function log(aksi: string, entitas: string, entitasId: string, bookingId?: string) {
  const user = await requireUser();
  await prisma.activityLog.create({
    data: { actorId: user.id, actorNama: user.name, aksi, entitas, entitasId, bookingId },
  });
}

/** Content editing is limited to the roles that own the public site copy. */
async function requireContentEditor() {
  const user = await requireUser();
  if (user.role !== "OWNER" && user.role !== "EDITOR") throw new Error("Tidak punya akses");
  return user;
}

/** @db.Date columns store UTC midnight; a Jakarta offset would shift the day back. */
function dateOnly(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Tanggal tidak valid");
  }
  return date;
}

/** `datetime-local` has no timezone; the editor works in Jakarta time. */
function jakartaDateTime(value: string): Date {
  const hasZone = /(?:Z|[+-]\d{2}:\d{2})$/.test(value);
  const minutePrecision = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value);
  return new Date(hasZone ? value : minutePrecision ? `${value}:00+07:00` : value);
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
  const booking = await prisma.booking.findUnique({
    where: { kode },
    select: { id: true, status: true },
  });
  if (!booking) throw new Error("Booking tidak ditemukan");
  if (!BOOKING_FLOW[booking.status].includes(next)) throw new Error("Transisi status tidak valid");

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({ where: { id: booking.id }, data: { status: next } });
    if (next === "REFUNDED") {
      await tx.invoice.updateMany({
        where: { bookingId: booking.id, status: { not: "VOID" } },
        data: { status: "VOID" },
      });
    }
    await recalcFinance(tx, booking.id);
  }, FINANCE_TX_OPTIONS);

  await log(`Ubah status ke ${next}`, "Booking", booking.id, booking.id);
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard/payments");
  revalidatePath("/dashboard");
}

export async function recordPayment(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const kode = String(formData.get("kode") ?? "");
  const jumlah = Number(formData.get("jumlah"));
  const metodeRaw = String(formData.get("metode") ?? "TRANSFER");
  // The enum is allow-listed here: a crafted form value must not reach Prisma.
  const metode = (Object.hasOwn(PaymentMethod, metodeRaw) ? metodeRaw : "TRANSFER") as PaymentMethod;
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
  if (!Number.isFinite(jumlah) || !Number.isInteger(jumlah) || jumlah <= 0) {
    throw new Error("Jumlah pembayaran tidak valid");
  }

  // One transaction, row-locked: two payments for the same booking cannot both
  // read the same "paid so far" and overwrite each other's `terbayar`.
  const { bookingId, invoiceId } = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`finance:${kode}`})::bigint)`;
    const booking = await tx.booking.findUnique({
      where: { kode },
      select: { id: true, total: true, status: true },
    });
    if (!booking) throw new Error("Booking tidak ditemukan");
    if (booking.status === "CANCELLED" || booking.status === "REJECTED" || booking.status === "REFUNDED") {
      throw new Error("Booking ini sudah ditutup; pembayaran tidak bisa dicatat.");
    }

    const sum = await tx.payment.aggregate({ where: { bookingId: booking.id }, _sum: { jumlah: true } });
    const paid = sum._sum.jumlah ?? 0;
    if (paid + jumlah > booking.total) {
      const sisa = new Intl.NumberFormat("id-ID").format(Math.max(0, booking.total - paid));
      throw new Error(`Jumlah melebihi sisa tagihan (Rp ${sisa}). Kurangi nominalnya.`);
    }

    await tx.payment.create({ data: { bookingId: booking.id, jumlah, metode, catatan, buktiUrl } });
    await recalcFinance(tx, booking.id);
    const invoice = await tx.invoice.findUnique({
      where: { bookingId: booking.id },
      select: { id: true },
    });
    return { bookingId: booking.id, invoiceId: invoice?.id ?? null };
  }, FINANCE_TX_OPTIONS);

  await log(`Catat pembayaran ${new Intl.NumberFormat("id-ID").format(jumlah)}`, "Payment", bookingId, bookingId);
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard/payments");
  if (invoiceId) revalidatePath(`/dashboard/payments/${invoiceId}`);
  revalidatePath("/dashboard");
}

/** Void an invoice without deleting it, so the number stays auditable. The
 *  booking is untouched: a void invoice just stops counting as receivables. */
export async function voidInvoice(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "");
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    select: { id: true, nomor: true, bookingId: true, status: true },
  });
  if (!invoice) throw new Error("Invoice tidak ditemukan");
  if (invoice.status === "VOID") throw new Error("Invoice sudah di-void");
  if (invoice.status === "PAID") throw new Error("Invoice lunas tidak bisa di-void.");

  await prisma.invoice.update({ where: { id: invoice.id }, data: { status: "VOID" } });
  await log(`Void invoice ${invoice.nomor}`, "Invoice", invoice.id, invoice.bookingId);
  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/payments/${invoice.id}`);
  revalidatePath("/dashboard");
}

/** Reset a void invoice so it can be collected again. The due date is pushed
 *  out by the configured window, because the old one is likely already past. */
export async function reopenInvoice(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "");
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    select: { id: true, nomor: true, bookingId: true, status: true },
  });
  if (!invoice) throw new Error("Invoice tidak ditemukan");
  if (invoice.status !== "VOID") throw new Error("Hanya invoice void yang bisa dibuka kembali");

  const { dueDays } = await getPaymentSettings();
  await prisma.$transaction(async (tx) => {
    await tx.invoice.update({
      where: { id: invoice.id },
      data: { status: "SENT", jatuhTempo: new Date(Date.now() + dueDays * 86_400_000) },
    });
    await recalcFinance(tx, invoice.bookingId);
  }, FINANCE_TX_OPTIONS);

  await log(`Buka kembali invoice ${invoice.nomor}`, "Invoice", invoice.id, invoice.bookingId);
  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/payments/${invoice.id}`);
  revalidatePath("/dashboard");
}

/** Move the due date. Kept separate from creating an invoice, because a client
 *  asking for more time is the common case the fixed window cannot express. */
export async function setInvoiceDueDate(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "");
  const raw = String(formData.get("jatuhTempo") ?? "").trim();
  const due = dateOnly(raw);
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    select: { id: true, nomor: true, bookingId: true, status: true },
  });
  if (!invoice) throw new Error("Invoice tidak ditemukan");
  if (invoice.status === "VOID") throw new Error("Invoice void tidak punya jatuh tempo");
  if (invoice.status === "PAID") throw new Error("Invoice sudah lunas");

  await prisma.invoice.update({ where: { id: invoice.id }, data: { jatuhTempo: due } });
  await log(`Ubah jatuh tempo ${invoice.nomor}`, "Invoice", invoice.id, invoice.bookingId);
  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/payments/${invoice.id}`);
}

/** Email the invoice as a plain-text notice. The PDF lives in the browser's
 *  print dialog, so the message links back to the printable page instead of
 *  attaching a file the server would have to generate. */
export async function sendInvoiceEmail(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "");
  const invoice = await prisma.invoice.findUnique({
    where: { id },
    include: { booking: { select: { kode: true, nama: true, email: true } } },
  });
  if (!invoice) throw new Error("Invoice tidak ditemukan");
  if (invoice.status === "VOID") throw new Error("Invoice void tidak bisa dikirim");

  const settings = await getPaymentSettings();
  const sisa = Math.max(0, invoice.total - invoice.terbayar);
  const lines = [
    `Halo ${invoice.booking.nama},`,
    "",
    `Berikut tagihan untuk booking ${invoice.booking.kode}.`,
    `Nomor invoice : ${invoice.nomor}`,
    `Total         : Rp ${new Intl.NumberFormat("id-ID").format(invoice.total)}`,
    `Sudah dibayar : Rp ${new Intl.NumberFormat("id-ID").format(invoice.terbayar)}`,
    `Sisa tagihan  : Rp ${new Intl.NumberFormat("id-ID").format(sisa)}`,
    `Jatuh tempo   : ${formatDate(invoice.jatuhTempo)}`,
  ];
  if (settings.bankName || settings.accountNumber) {
    lines.push(
      "",
      "Transfer ke:",
      settings.bankName,
      settings.accountNumber,
      settings.accountHolder ? `a.n. ${settings.accountHolder}` : "",
    );
  }
  if (settings.instructions) lines.push("", settings.instructions);
  lines.push("", "Terima kasih.", siteConfig.name);

  const result = await sendEmail({
    to: invoice.booking.email,
    subject: `Invoice ${invoice.nomor} — ${siteConfig.name}`,
    text: lines.filter((line) => line !== undefined).join("\n"),
  });
  if (!result.sent) {
    throw new Error("Email gagal dikirim. Periksa konfigurasi email lalu coba lagi.");
  }

  await log(`Kirim invoice ${invoice.nomor}`, "Invoice", invoice.id, invoice.bookingId);
  revalidatePath(`/dashboard/payments/${invoice.id}`);
}

export async function createManualBooking(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const nama = String(formData.get("nama") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const whatsappRaw = String(formData.get("whatsapp") ?? "").trim();
  const paketNama = String(formData.get("paketNama") ?? "").trim();
  const kategori = String(formData.get("kategori") ?? "studio");
  const tanggalRaw = String(formData.get("tanggal") ?? "");
  const waktu = String(formData.get("waktu") ?? "10:00");
  const ruang = String(formData.get("ruang") ?? "studio-a");
  const total = Number(formData.get("total") ?? 0);
  const jumlahOrang = Number(formData.get("jumlahOrang") ?? 2);

  if (!nama || !email || !paketNama || !tanggalRaw) throw new Error("Lengkapi nama, email, paket, dan tanggal");
  if (!z.email().safeParse(email).success) throw new Error("Format email tidak valid.");
  const wa = waSchema.safeParse(whatsappRaw);
  if (!wa.success) throw new Error(wa.error.issues[0]?.message ?? "Nomor WhatsApp tidak valid.");
  const whatsapp = normaliseWa(wa.data);
  if (!Number.isFinite(total) || total < 0) throw new Error("Total tidak valid");
  const tanggal = dateOnly(tanggalRaw);

  const dp = Math.round((total * (await getPaymentSettings()).dpPercent) / 100);
  const step = (await getBookingSettings()).slotStepMinutes;
  const catalog = await prisma.package.findFirst({
    where: { nama: paketNama },
    select: { id: true, durasiMenit: true },
  });
  const paketId = catalog?.id ?? "manual";
  const wanted = occupiedStarts(waktu, catalog?.durasiMenit ?? step, step);
  const slotTaken = new Error(`Slot ${waktu} di ${ruang} sudah terisi.`);

  let booking: { id: string; kode: string } | null = null;
  let slotBlocked = false;
  for (let attempt = 0; attempt < 3 && !booking; attempt += 1) {
    const kode = await nextKode(prisma);
    try {
      const created = await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotLockKey(tanggalRaw, ruang)})::bigint)`;
        const busy = await busySlots(tx, tanggalRaw, ruang, undefined, step);
        if (wanted.some((start) => busy.has(start))) return null;
        if (await isDateBlocked(tx, tanggalRaw)) throw new DateBlockedError();

        const client = await tx.client.upsert({
          where: { email },
          // A new booking never rewrites the client's master contact details;
          // a typo in the booking form must not corrupt the saved client.
          update: {},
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
            sumber: "manual",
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

/** Validates the contact fields shared by client create and edit. */
function parseClientInput(formData: FormData) {
  const nama = String(formData.get("nama") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const whatsappRaw = String(formData.get("whatsapp") ?? "").trim();
  const alamat = String(formData.get("alamat") ?? "").trim();
  const catatan = String(formData.get("catatan") ?? "").trim();
  const tags = [
    ...new Set(
      String(formData.get("tags") ?? "")
        .split(",")
        .map((tag) => tag.trim().slice(0, 24))
        .filter(Boolean),
    ),
  ].slice(0, 12);

  if (nama.length < 2) throw new Error("Nama minimal 2 karakter.");
  if (!z.email().safeParse(email).success) throw new Error("Format email tidak valid.");
  const wa = waSchema.safeParse(whatsappRaw);
  if (!wa.success) throw new Error(wa.error.issues[0]?.message ?? "Nomor WhatsApp tidak valid.");
  if (alamat.length > 200) throw new Error("Alamat maksimal 200 karakter.");
  if (catatan.length > 1_000) throw new Error("Catatan maksimal 1.000 karakter.");

  return {
    nama,
    email,
    whatsapp: normaliseWa(wa.data),
    alamat: alamat || null,
    catatan: catatan || null,
    tags,
  };
}

export async function createClient(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const data = parseClientInput(formData);
  let client: { id: string };
  try {
    client = await prisma.client.create({ data, select: { id: true } });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw new Error("Email sudah dipakai klien lain.");
    throw error;
  }

  revalidatePath("/dashboard/clients");
  return client.id;
}

/** Master client edit. Bookings keep their own snapshot, so this only changes
 *  the saved contact record. */
export async function updateClient(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Klien tidak ditemukan.");
  const data = parseClientInput(formData);

  try {
    await prisma.client.update({ where: { id }, data });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw new Error("Email sudah dipakai klien lain.");
    if ((error as { code?: string }).code === "P2025") throw new Error("Klien tidak ditemukan.");
    throw error;
  }

  revalidatePath("/dashboard/clients");
  revalidatePath(`/dashboard/clients/${id}`);
  return id;
}

/** Deletes the contact record only. Bookings survive through their snapshot;
 *  clients with an active booking must wait until those are cancelled. */
export async function deleteClient(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const id = String(formData.get("id") ?? "").trim();
  if (!id) throw new Error("Klien tidak ditemukan.");

  const active = await prisma.booking.count({
    where: { clientId: id, status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
  });
  if (active > 0) {
    throw new Error(`Masih ada ${active} booking aktif. Batalkan atau selesaikan dulu sebelum menghapus klien.`);
  }

  try {
    await prisma.client.delete({ where: { id } });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") throw new Error("Klien tidak ditemukan.");
    throw error;
  }

  revalidatePath("/dashboard/clients");
  revalidatePath("/dashboard");
  await log("Hapus klien", "Client", id);
  redirect("/dashboard/clients");
}

/** Moves the secondary client's bookings to the primary, unions tags, fills
 *  empty notes, then removes the duplicate. */
export async function mergeClients(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const primaryId = String(formData.get("primaryId") ?? "").trim();
  const secondaryId = String(formData.get("secondaryId") ?? "").trim();
  if (!primaryId || !secondaryId) throw new Error("Pilih klien yang akan digabungkan.");
  if (primaryId === secondaryId) throw new Error("Pilih klien yang berbeda.");

  try {
    await prisma.$transaction(async (tx) => {
      const [keep, drop] = await Promise.all([
        tx.client.findUnique({
          where: { id: primaryId },
          select: { alamat: true, catatan: true, tags: true },
        }),
        tx.client.findUnique({
          where: { id: secondaryId },
          select: { id: true, alamat: true, catatan: true, tags: true },
        }),
      ]);
      if (!keep || !drop) throw new Error("Klien tidak ditemukan.");

      await tx.booking.updateMany({
        where: { clientId: secondaryId },
        data: { clientId: primaryId },
      });

      await tx.client.update({
        where: { id: primaryId },
        data: {
          tags: mergeTags(keep.tags, drop.tags),
          alamat: keep.alamat || drop.alamat,
          catatan: keep.catatan || drop.catatan,
        },
      });

      await tx.client.delete({ where: { id: secondaryId } });
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") throw new Error("Klien tidak ditemukan.");
    throw error;
  }

  await log("Gabung klien duplikat", "Client", primaryId);
  revalidatePath("/dashboard/clients");
  revalidatePath(`/dashboard/clients/${primaryId}`);
  revalidatePath("/dashboard/bookings");
  return primaryId;
}

export async function bulkDeleteClients(
  _prev: { ok?: string; error?: string },
  formData: FormData,
): Promise<{ ok?: string; error?: string }> {
  try {
    const user = await requireUser();
    if (user.role === "EDITOR") throw new Error("Tidak punya akses");

    const ids = [...new Set(formData.getAll("id").map(String).filter(Boolean))].slice(0, 100);
    if (ids.length === 0) return { error: "Pilih minimal satu klien." };

    const active = await prisma.booking.groupBy({
      by: ["clientId"],
      where: { clientId: { in: ids }, status: { in: ["PENDING", "CONFIRMED", "IN_PROGRESS"] } },
    });
    const blocked = new Set(active.map((row) => row.clientId).filter((id): id is string => Boolean(id)));
    const { deletable, skipped } = partitionDeletable(ids, blocked);

    if (deletable.length > 0) {
      await prisma.client.deleteMany({ where: { id: { in: deletable } } });
      await log(`Hapus ${deletable.length} klien massal`, "Client", "bulk");
    }

    revalidatePath("/dashboard/clients");
    revalidatePath("/dashboard");
    if (deletable.length === 0) {
      return { error: "Semua klien terpilih masih punya booking aktif." };
    }
    return {
      ok:
        skipped.length > 0
          ? `${deletable.length} klien dihapus, ${skipped.length} dilewati karena masih punya booking aktif.`
          : `${deletable.length} klien dihapus.`,
    };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Gagal menghapus klien." };
  }
}

export async function bulkSetBookingStatus(
  _prev: { ok?: string; error?: string },
  formData: FormData,
): Promise<{ ok?: string; error?: string }> {
  try {
    const user = await requireUser();
    if (user.role === "EDITOR") throw new Error("Tidak punya akses");

    const target = String(formData.get("status") ?? "") as BookingStatus;
    const kodes = [...new Set(formData.getAll("kode").map(String).filter(Boolean))].slice(0, 100);
    if (kodes.length === 0) return { error: "Pilih minimal satu booking." };

    const sources = (Object.keys(BOOKING_FLOW) as BookingStatus[]).filter((status) =>
      BOOKING_FLOW[status].includes(target),
    );
    if (!["CONFIRMED", "CANCELLED", "COMPLETED"].includes(target) || sources.length === 0) {
      return { error: "Status tujuan tidak didukung untuk aksi massal." };
    }

    const { count } = await prisma.booking.updateMany({
      where: { kode: { in: kodes }, status: { in: sources } },
      data: { status: target },
    });
    if (count === 0) return { error: "Tidak ada booking yang bisa diubah ke status itu." };

    // The payment badge is derived from status + ledger; bulk moves must keep it
    // in step, so re-derive for the rows that actually changed.
    const changed = await prisma.booking.findMany({
      where: { kode: { in: kodes }, status: target },
      select: { id: true },
    });
    await prisma.$transaction(async (tx) => {
      for (const row of changed) await recalcFinance(tx, row.id);
    }, FINANCE_TX_OPTIONS);

    await log(`Ubah status massal ke ${target}`, "Booking", "bulk");
    revalidatePath("/dashboard/bookings");
    revalidatePath("/dashboard");
    revalidatePath("/dashboard/payments");
    revalidatePath("/dashboard/calendar");
    return { ok: `${count} booking diperbarui.` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Gagal memperbarui booking." };
  }
}

/** Staff correction of the booking snapshot. Moving the slot re-checks the
 *  room-day lock, exactly like the create flow. */
export async function updateBooking(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const kode = String(formData.get("kode") ?? "");
  const booking = await prisma.booking.findUnique({ where: { kode } });
  if (!booking) throw new Error("Booking tidak ditemukan");

  const nama = String(formData.get("nama") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const whatsapp = String(formData.get("whatsapp") ?? "").trim();
  const paketNama = String(formData.get("paketNama") ?? "").trim();
  const kategori = String(formData.get("kategori") ?? booking.kategori).trim();
  const tanggalRaw = String(formData.get("tanggal") ?? "");
  const waktu = String(formData.get("waktu") ?? "").trim();
  const ruang = String(formData.get("ruang") ?? "").trim();
  const total = Number(formData.get("total"));
  const jumlahOrang = Number(formData.get("jumlahOrang"));
  const catatan = String(formData.get("catatan") ?? "").trim() || null;

  if (!nama || !email || !whatsapp || !paketNama || !tanggalRaw || !waktu) {
    throw new Error("Lengkapi nama, kontak, paket, tanggal, dan jam.");
  }
  if (!Number.isFinite(total) || total < 0) throw new Error("Total tidak valid");
  if (!ROOMS.some((room) => room.id === ruang)) throw new Error("Ruang tidak valid");

  const tanggal = dateOnly(tanggalRaw);
  const moved =
    tanggal.getTime() !== booking.tanggal.getTime() ||
    waktu !== booking.waktu ||
    ruang !== booking.ruang;
  const active = ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(booking.status);
  if (moved && !active) {
    throw new Error("Jadwal booking dengan status ini tidak bisa diubah.");
  }

  const [settings, bookSettings, catalog] = await Promise.all([
    getPaymentSettings(),
    getBookingSettings(),
    prisma.package.findFirst({
      where: { nama: paketNama },
      select: { id: true, durasiMenit: true },
    }),
  ]);
  const paketId = catalog?.id ?? booking.paketId;
  const data = {
    nama,
    email,
    whatsapp,
    paketId,
    paketNama,
    kategori,
    tanggal,
    waktu,
    ruang,
    jumlahOrang: Number.isFinite(jumlahOrang) ? Math.min(20, Math.max(1, jumlahOrang)) : booking.jumlahOrang,
    total,
    dp: total === booking.total ? booking.dp : Math.round((total * settings.dpPercent) / 100),
    catatan,
  };

  if (moved) {
    const wanted = occupiedStarts(waktu, catalog?.durasiMenit ?? bookSettings.slotStepMinutes, bookSettings.slotStepMinutes);
    const slotTaken = new Error(`Slot ${waktu} di ${ruang} sudah terisi.`);
    let slotBlocked = false;

    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotLockKey(tanggalRaw, ruang)})::bigint)`;
      const busy = await busySlots(tx, tanggalRaw, ruang, booking.id, bookSettings.slotStepMinutes);
      if (wanted.some((start) => busy.has(start))) {
        slotBlocked = true;
        return;
      }
      if (await isDateBlocked(tx, tanggalRaw)) throw new Error(`Tanggal ${tanggalRaw} diblokir studio.`);
      await tx.booking.update({ where: { id: booking.id }, data });
      // A reprice must reach the invoice too, or the client keeps the old total.
      await recalcFinance(tx, booking.id);
    }, SLOT_TX_OPTIONS);

    if (slotBlocked) throw slotTaken;
  } else {
    await prisma.$transaction(async (tx) => {
      await tx.booking.update({ where: { id: booking.id }, data });
      await recalcFinance(tx, booking.id);
    }, FINANCE_TX_OPTIONS);
  }

  await log("Ubah booking", "Booking", booking.id, booking.id);
  revalidatePath("/dashboard/bookings");
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/payments");
  revalidatePath("/dashboard/calendar");
}

/** Hard delete is limited to bookings with no financial history. Everything
 *  else must be cancelled/refunded so the audit trail survives. */
export async function deleteBooking(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");

  const kode = String(formData.get("kode") ?? "");
  const booking = await prisma.booking.findUnique({
    where: { kode },
    include: { _count: { select: { payments: true } }, invoice: { select: { nomor: true } } },
  });
  if (!booking) throw new Error("Booking tidak ditemukan");
  if (booking.invoice) {
    throw new Error(`Booking punya invoice ${booking.invoice.nomor}. Batalkan booking agar riwayat tagihan tetap ada.`);
  }
  if (booking._count.payments > 0) {
    throw new Error("Booking sudah punya pembayaran. Batalkan atau refund agar riwayat pembayaran tetap ada.");
  }
  if (!["PENDING", "CANCELLED", "REJECTED"].includes(booking.status)) {
    throw new Error("Hanya booking yang belum berjalan yang bisa dihapus.");
  }

  await prisma.booking.delete({ where: { id: booking.id } });
  await log("Hapus booking", "Booking", booking.id);
  revalidatePath("/dashboard/bookings");
  revalidatePath("/dashboard");
  revalidatePath("/dashboard/calendar");
}

export async function createInvoice(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const kode = String(formData.get("kode") ?? "");
  const paymentSettings = await getPaymentSettings();

  // The number is allocated inside a lock, so two "Buat invoice" clicks in the
  // same month cannot both read the same last number.
  const nomor = await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext('invoice-number')::bigint)`;
    const booking = await tx.booking.findUnique({
      where: { kode },
      include: { invoice: true, payments: { select: { jumlah: true } } },
    });
    if (!booking) throw new Error("Booking tidak ditemukan");
    if (booking.invoice) throw new Error(`Invoice ${booking.invoice.nomor} sudah ada`);
    if (booking.status === "CANCELLED" || booking.status === "REJECTED" || booking.status === "REFUNDED") {
      throw new Error("Booking tidak bisa ditagih");
    }

    const [year, month] = jakartaToday().split("-") as [string, string];
    const prefix = `INV-${year}${month}-`;
    const last = await tx.invoice.findFirst({
      where: { nomor: { startsWith: prefix } },
      orderBy: { nomor: "desc" },
      select: { nomor: true },
    });
    const number = `${prefix}${String(Number(last?.nomor.slice(prefix.length) ?? 0) + 1).padStart(4, "0")}`;
    const paid = booking.payments.reduce((sum, payment) => sum + payment.jumlah, 0);

    const invoice = await tx.invoice.create({
      data: {
        nomor: number,
        bookingId: booking.id,
        total: booking.total,
        terbayar: paid,
        jatuhTempo: new Date(Date.now() + paymentSettings.dueDays * 86_400_000),
        status: paid >= booking.total ? "PAID" : "SENT",
      },
      select: { id: true },
    });
    await tx.activityLog.create({
      data: {
        actorId: user.id,
        actorNama: user.name,
        aksi: `Buat invoice ${number}`,
        entitas: "Invoice",
        entitasId: invoice.id,
        bookingId: booking.id,
      },
    });
    return number;
  }, FINANCE_TX_OPTIONS);

  revalidatePath("/dashboard/payments");
  revalidatePath(`/dashboard/bookings/${kode}`);
  revalidatePath("/dashboard");
  return nomor;
}

const MESSAGE_STATUS_VALUES = ["NEW", "READ", "REPLIED", "ARCHIVED", "SPAM"] as const;
type MessageStatusValue = (typeof MESSAGE_STATUS_VALUES)[number];

export async function markMessage(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  const raw = String(formData.get("status") ?? "ARCHIVED");
  if (!id) return { error: "Pesan tidak ditemukan." };
  if (!(MESSAGE_STATUS_VALUES as readonly string[]).includes(raw)) return { error: "Status tidak valid" };
  const status = raw as MessageStatusValue;
  try {
    // Keep an earlier reply timestamp when a thread is archived or reopened;
    // only a fresh "replied" overwrites it.
    await prisma.message.update({
      where: { id },
      data: {
        status,
        ...(status === "REPLIED" ? { repliedAt: new Date() } : {}),
        spamAt: status === "SPAM" ? new Date() : null,
      },
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") return { error: "Pesan sudah tidak ada." };
    throw error;
  }
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

/** Opening a NEW message moves it to READ; the conditional update keeps a
 *  concurrent reply/archive from being overwritten. */
export async function markMessageRead(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "Pesan tidak ditemukan." };
  const { count } = await prisma.message.updateMany({
    where: { id, status: "NEW" },
    data: { status: "READ" },
  });
  if (count > 0) {
    revalidatePath("/dashboard/inbox");
    revalidatePath("/dashboard", "layout");
  }
  return { ok: true };
}

export async function deleteMessage(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "Pesan tidak ditemukan." };
  try {
    await prisma.message.delete({ where: { id } });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") return { error: "Pesan sudah tidak ada." };
    throw error;
  }
  await log("Hapus pesan", "Message", id);
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function updateMessageMeta(
  _prev: { ok?: string; error?: string },
  formData: FormData,
): Promise<{ ok?: string; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "Pesan tidak ditemukan." };

  const priority = String(formData.get("priority") ?? "NORMAL");
  if (!["LOW", "NORMAL", "HIGH"].includes(priority)) return { error: "Prioritas tidak valid." };
  const internalNote = String(formData.get("internalNote") ?? "").trim();
  if (internalNote.length > 2_000) return { error: "Catatan maksimal 2.000 karakter." };

  const assignedToId = String(formData.get("assignedToId") ?? "").trim();
  if (assignedToId) {
    const assignee = await prisma.user.findFirst({
      where: { id: assignedToId, isActive: true, role: { in: ["OWNER", "STAFF"] } },
      select: { id: true },
    });
    if (!assignee) return { error: "Petugas tidak tersedia." };
  }

  try {
    await prisma.message.update({
      where: { id },
      data: {
        priority: priority as "LOW" | "NORMAL" | "HIGH",
        internalNote: internalNote || null,
        assignedToId: assignedToId || null,
      },
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") return { error: "Pesan sudah tidak ada." };
    throw error;
  }
  revalidatePath("/dashboard/inbox");
  return { ok: "Detail pesan disimpan." };
}

export async function addReply(
  _prev: { ok?: string; error?: string },
  formData: FormData,
): Promise<{ ok?: string; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!id) return { error: "Pesan tidak ditemukan." };
  if (body.length < 2) return { error: "Tulis balasan minimal 2 karakter." };
  if (body.length > 5_000) return { error: "Balasan maksimal 5.000 karakter." };

  const message = await prisma.message.findUnique({
    where: { id },
    select: { email: true, subjek: true },
  });
  if (!message) return { error: "Pesan sudah tidak ada." };

  // Deliver first: a logged reply that never left would mark the thread as
  // answered while the visitor is still waiting.
  const delivery = await sendEmail({
    to: message.email,
    subject: `Re: ${message.subjek}`,
    text: body,
  });
  if (!delivery.sent && delivery.error) {
    return {
      error: `Email gagal dikirim (${delivery.error}). Balasan belum disimpan. Periksa API key dan domain EMAIL_FROM di Resend.`,
    };
  }

  try {
    await prisma.$transaction([
      prisma.messageReply.create({
        data: { messageId: id, actorId: user.id, actorNama: user.name, body },
      }),
      prisma.message.update({
        where: { id },
        data: { status: "REPLIED", repliedAt: new Date(), spamAt: null },
      }),
    ]);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "P2025" || code === "P2003") return { error: "Pesan sudah tidak ada." };
    throw error;
  }
  await log(delivery.sent ? "Kirim balasan pesan" : "Catat balasan pesan", "Message", id);
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard", "layout");
  return {
    ok: delivery.sent
      ? "Balasan terkirim lewat email dan tercatat."
      : "Balasan dicatat. Email otomatis belum aktif — kirim lewat klien email.",
  };
}

export async function blockSender(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const id = String(formData.get("id") ?? "").trim();
  if (!z.email().safeParse(email).success) return { error: "Email pengirim tidak valid." };

  await prisma.blockedSender.upsert({
    where: { email },
    create: { email },
    update: {},
  });
  if (id) {
    await prisma.message.updateMany({
      where: { id },
      data: { status: "SPAM", spamAt: new Date() },
    });
  }
  await log("Blokir pengirim", "BlockedSender", email);
  revalidatePath("/dashboard/inbox");
  revalidatePath("/dashboard", "layout");
  return { ok: true };
}

export async function unblockSender(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!z.email().safeParse(email).success) return { error: "Email pengirim tidak valid." };
  await prisma.blockedSender.deleteMany({ where: { email } });
  await log("Buka blokir pengirim", "BlockedSender", email);
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

export async function toggleMessageStar(formData: FormData): Promise<{ ok?: boolean; error?: string }> {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "").trim();
  if (!id) return { error: "Pesan tidak ditemukan." };
  try {
    const current = await prisma.message.findUnique({ where: { id }, select: { starred: true } });
    if (!current) return { error: "Pesan sudah tidak ada." };
    await prisma.message.update({ where: { id }, data: { starred: !current.starred } });
  } catch (error) {
    if ((error as { code?: string }).code === "P2025") return { error: "Pesan sudah tidak ada." };
    throw error;
  }
  revalidatePath("/dashboard/inbox");
  return { ok: true };
}

export async function bulkMessages(
  _prev: { ok?: string; error?: string },
  formData: FormData,
): Promise<{ ok?: string; error?: string }> {
  try {
    const user = await requireUser();
    if (user.role === "EDITOR") throw new Error("Tidak punya akses");

    const ids = [...new Set(formData.getAll("id").map(String).filter(Boolean))].slice(0, 100);
    if (ids.length === 0) return { error: "Pilih minimal satu pesan." };

    const intent = String(formData.get("intent") ?? "");
    if (intent === "DELETE") {
      const { count } = await prisma.message.deleteMany({ where: { id: { in: ids } } });
      if (count === 0) return { error: "Pesan terpilih sudah tidak ada." };
      await log(`Hapus ${count} pesan massal`, "Message", "bulk");
      revalidatePath("/dashboard/inbox");
      revalidatePath("/dashboard", "layout");
      return { ok: `${count} pesan dihapus.` };
    }

    const status: MessageStatusValue | "" =
      intent === "ARCHIVE"
        ? "ARCHIVED"
        : intent === "RESTORE"
          ? "READ"
          : intent === "SPAM"
            ? "SPAM"
            : intent === "READ"
              ? "READ"
              : "";
    if (!status) return { error: "Aksi pesan tidak valid." };

    const { count } = await prisma.message.updateMany({
      where: { id: { in: ids } },
      data: { status, spamAt: status === "SPAM" ? new Date() : null },
    });
    if (count === 0) return { error: "Pesan terpilih sudah tidak ada." };
    revalidatePath("/dashboard/inbox");
    revalidatePath("/dashboard", "layout");
    return { ok: count === 1 ? "1 pesan diperbarui." : `${count} pesan diperbarui.` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Gagal memperbarui pesan." };
  }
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

export async function deleteTestimonial(formData: FormData) {
  const user = await requireUser();
  if (user.role !== "EDITOR" && user.role !== "OWNER") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  const row = await prisma.testimonial.findUnique({ where: { id }, select: { id: true } });
  if (!row) return;

  await prisma.testimonial.delete({ where: { id: row.id } });
  await log("Hapus testimoni", "Testimonial", row.id);
  updateTag("public-content");
  revalidatePath("/dashboard/manage/testimoni");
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
  if (alasan.length > 120) throw new Error("Alasan maksimal 120 karakter");
  if (tanggal < jakartaToday()) throw new Error("Tidak bisa memblokir tanggal yang sudah lewat");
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

const categorySchema = z.object({
  slug: z.string().trim().min(1, "Kategori tidak valid").max(80).regex(CATEGORY_SLUG_RE, "Kategori tidak valid"),
  nama: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(60, "Nama kategori maksimal 60 karakter"),
  tab: z.string().trim().min(1, "Label tab wajib diisi").max(24, "Label tab maksimal 24 karakter"),
  eyebrow: z.string().trim().min(1, "Eyebrow wajib diisi").max(32, "Eyebrow maksimal 32 karakter"),
  deskripsi: z
    .string()
    .trim()
    .min(10, "Deskripsi minimal 10 karakter")
    .max(400, "Deskripsi maksimal 400 karakter"),
  tampil: z.boolean(),
});

const categoryCopySchema = categorySchema.omit({ slug: true });

/** New categories are real rows (the table already exists); the slug comes
 *  from the name so every public URL stays readable. */
export async function createCategory(formData: FormData) {
  await requireContentEditor();

  const parsed = categoryCopySchema.safeParse({
    nama: String(formData.get("nama") ?? ""),
    tab: String(formData.get("tab") ?? ""),
    eyebrow: String(formData.get("eyebrow") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    tampil: formData.get("tampil") === "on",
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Data kategori tidak valid");
  }

  const slug = slugify(parsed.data.nama) || "kategori";
  const existing = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  if (existing) throw new Error(`Kategori dengan slug "${slug}" sudah ada. Ubah namanya.`);

  const last = await prisma.category.findFirst({ orderBy: { urutan: "desc" }, select: { urutan: true } });
  const created = await prisma.category.create({
    data: {
      slug,
      ...parsed.data,
      urutan: Math.max(CATEGORY_SLUGS.length - 1, last?.urutan ?? -1) + 1,
    },
  });
  await log("Tambah kategori", "Category", created.id);
  updateTag("public-content");
  revalidatePath("/dashboard/manage/portofolio");
  revalidatePath("/dashboard/manage/layanan");
  revalidatePath("/portofolio");
  revalidatePath("/layanan");
  revalidatePath("/");
  revalidatePath("/", "layout");
  return created.slug;
}

/** Portfolio categories keep their slugs; only the copy, order, and
 *  visibility are editable (packages and bookings reference the slugs). */
export async function updateCategory(formData: FormData) {
  await requireContentEditor();

  const parsed = categorySchema.safeParse({
    slug: String(formData.get("slug") ?? ""),
    nama: String(formData.get("nama") ?? ""),
    tab: String(formData.get("tab") ?? ""),
    eyebrow: String(formData.get("eyebrow") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    tampil: formData.get("tampil") === "on",
  });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message ?? "Data kategori tidak valid");
  }

  const current = await prisma.category.findUnique({ where: { slug: parsed.data.slug } });
  if (!current) throw new Error("Kategori tidak ditemukan");

  await prisma.category.update({
    where: { id: current.id },
    data: {
      nama: parsed.data.nama,
      tab: parsed.data.tab,
      eyebrow: parsed.data.eyebrow,
      deskripsi: parsed.data.deskripsi,
      tampil: parsed.data.tampil,
    },
  });
  await log("Perbarui kategori", "Category", current.id);
  updateTag("public-content");
  revalidatePath("/dashboard/manage/portofolio");
  revalidatePath("/dashboard/manage/layanan");
  revalidatePath("/portofolio");
  revalidatePath(`/portofolio/${current.slug}`);
  revalidatePath("/layanan");
  revalidatePath("/");
  revalidatePath("/", "layout");
}

/** Swaps urutan with the neighbour; order is controlled here, not typed in. */
export async function moveCategory(formData: FormData) {
  await requireContentEditor();

  const slug = String(formData.get("slug") ?? "");
  const direction = String(formData.get("arah") ?? "") === "naik" ? -1 : 1;
  if (!CATEGORY_SLUG_RE.test(slug)) throw new Error("Kategori tidak valid");

  const rows = await prisma.category.findMany({ orderBy: [{ urutan: "asc" }, { slug: "asc" }] });
  const index = rows.findIndex((row) => row.slug === slug);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return;

  await prisma.$transaction([
    prisma.category.update({ where: { id: rows[index].id }, data: { urutan: rows[target].urutan } }),
    prisma.category.update({ where: { id: rows[target].id }, data: { urutan: rows[index].urutan } }),
  ]);
  updateTag("public-content");
  revalidatePath("/dashboard/manage/portofolio");
  revalidatePath("/portofolio");
  revalidatePath(`/portofolio/${slug}`);
  revalidatePath("/layanan");
  revalidatePath("/");
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------------ */
/* Portfolio galleries                                                 */
/* ------------------------------------------------------------------ */

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

/** Slugs are public identifiers; keep them unique without failing the form. */
async function uniqueGallerySlug(base: string, excludeId?: string): Promise<string> {
  const seed = base || "galeri";
  for (let suffix = 1; suffix <= 50; suffix++) {
    const slug = suffix === 1 ? seed : `${seed}-${suffix}`;
    const existing = await prisma.gallery.findUnique({ where: { slug }, select: { id: true } });
    if (!existing || existing.id === excludeId) return slug;
  }
  throw new Error("Slug tidak tersedia. Coba judul lain.");
}

/** Photo paths may point at the repo's own images or the studio's R2 bucket.
 *  Nothing is fetched server-side; restricting the origin keeps next/image and
 *  the public page from pointing at arbitrary hosts. */
function normalisePhotoSrc(value: string): string {
  const src = value.trim();
  if (src.length > 500) throw new Error("Path gambar terlalu panjang.");
  const local = src.startsWith("/") && !src.startsWith("//") && !src.includes("\\");
  const base = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  const remote = base ? src.startsWith(`${base}/`) : false;
  if (!local && !remote) {
    throw new Error("Path gambar harus diawali / (mis. /images/portofolio/...) atau URL storage studio.");
  }
  return src;
}

async function assertPublishable(id: string) {
  const gallery = await prisma.gallery.findUnique({
    where: { id },
    include: { photos: { select: { src: true, alt: true } } },
  });
  if (!gallery) throw new Error("Galeri tidak ditemukan");
  if (gallery.photos.length === 0) throw new Error("Tambahkan minimal satu foto sebelum menerbitkan.");
  if (!gallery.sampul) throw new Error("Pilih sampul galeri sebelum menerbitkan.");
  if (!gallery.photos.some((photo) => photo.src === gallery.sampul)) {
    throw new Error("Sampul galeri harus salah satu fotonya.");
  }
  if (gallery.photos.some((photo) => photo.alt.trim().length === 0)) {
    throw new Error("Lengkapi alt text semua foto sebelum menerbitkan.");
  }
  return gallery;
}

function revalidatePortfolio(kategori?: string) {
  updateTag("public-content");
  revalidatePath("/dashboard/manage/portofolio");
  revalidatePath("/portofolio");
  if (kategori) revalidatePath(`/portofolio/${kategori}`);
}

/** Seeded defaults stay valid even on a database whose Category table was
 *  never filled; anything else must be a category created from the dashboard. */
async function assertCategoryExists(slug: string) {
  if (!CATEGORY_SLUG_RE.test(slug)) throw new Error("Kategori tidak valid");
  if ((CATEGORY_SLUGS as readonly string[]).includes(slug)) return;
  const row = await prisma.category.findUnique({ where: { slug }, select: { id: true } });
  if (!row) throw new Error("Kategori tidak valid");
}

const galleryCreateSchema = z.object({
  judul: z.string().trim().min(3, "Judul minimal 3 karakter").max(90, "Judul maksimal 90 karakter"),
  kategori: z.string().regex(CATEGORY_SLUG_RE, "Kategori tidak valid"),
});

/** Creates a draft gallery and returns its id so the client can open the editor. */
export async function createGallery(formData: FormData): Promise<string> {
  await requireContentEditor();
  const parsed = galleryCreateSchema.safeParse({
    judul: String(formData.get("judul") ?? ""),
    kategori: String(formData.get("kategori") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data galeri tidak valid");
  await assertCategoryExists(parsed.data.kategori);

  const slug = await uniqueGallerySlug(slugify(parsed.data.judul));
  const gallery = await prisma.gallery.create({
    data: { judul: parsed.data.judul, slug, kategori: parsed.data.kategori, status: "DRAFT" },
  });
  await log("Buat galeri", "Gallery", gallery.id);
  revalidatePortfolio(gallery.kategori);
  return gallery.id;
}

const galleryUpdateSchema = z.object({
  id: z.string().min(1, "Galeri tidak valid"),
  judul: z.string().trim().min(3, "Judul minimal 3 karakter").max(90, "Judul maksimal 90 karakter"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Slug minimal 3 karakter")
    .max(80, "Slug maksimal 80 karakter")
    .regex(SLUG_RE, "Slug hanya huruf kecil, angka, dan tanda hubung."),
  kategori: z.string().regex(CATEGORY_SLUG_RE, "Kategori tidak valid"),
  deskripsi: z.string().trim().max(600, "Deskripsi maksimal 600 karakter"),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});

export async function updateGallery(formData: FormData) {
  await requireContentEditor();
  const parsed = galleryUpdateSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    judul: String(formData.get("judul") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    kategori: String(formData.get("kategori") ?? ""),
    deskripsi: String(formData.get("deskripsi") ?? ""),
    status: String(formData.get("status") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data galeri tidak valid");
  await assertCategoryExists(parsed.data.kategori);

  const current = await prisma.gallery.findUnique({ where: { id: parsed.data.id } });
  if (!current) throw new Error("Galeri tidak ditemukan");

  if (parsed.data.status === "PUBLISHED") await assertPublishable(current.id);
  const slug = await uniqueGallerySlug(parsed.data.slug, current.id);

  await prisma.gallery.update({
    where: { id: current.id },
    data: {
      judul: parsed.data.judul,
      slug,
      kategori: parsed.data.kategori,
      deskripsi: parsed.data.deskripsi || null,
      status: parsed.data.status,
      publishedAt:
        parsed.data.status === "PUBLISHED" ? current.publishedAt ?? new Date() : current.publishedAt,
    },
  });
  await log("Perbarui galeri", "Gallery", current.id);
  revalidatePortfolio(current.kategori);
  if (current.kategori !== parsed.data.kategori) revalidatePortfolio(parsed.data.kategori);
}

export async function deleteGallery(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const gallery = await prisma.gallery.findUnique({ where: { id }, select: { id: true, kategori: true } });
  if (!gallery) return;
  await prisma.gallery.delete({ where: { id: gallery.id } });
  await log("Hapus galeri", "Gallery", gallery.id);
  revalidatePortfolio(gallery.kategori);
  revalidatePath(`/dashboard/manage/portofolio/${id}`);
}

const photoSchema = z.object({
  galleryId: z.string().min(1, "Galeri tidak valid"),
  src: z.string().trim().transform(normalisePhotoSrc),
  alt: z.string().trim().min(3, "Alt text minimal 3 karakter").max(200, "Alt text maksimal 200 karakter"),
  caption: z.string().trim().max(200, "Caption maksimal 200 karakter"),
});

function photoSize(raw: FormDataEntryValue | null, fallback: number): number {
  if (raw === null || String(raw).trim() === "") return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1 || value > 20000) {
    throw new Error("Ukuran foto harus bilangan bulat antara 1 dan 20000.");
  }
  return value;
}

export async function addPhoto(formData: FormData) {
  await requireContentEditor();
  if (String(formData.get("src") ?? "").trim() === "") {
    throw new Error("Unggah file foto terlebih dahulu.");
  }
  const parsed = photoSchema.safeParse({
    galleryId: String(formData.get("galleryId") ?? ""),
    src: String(formData.get("src") ?? ""),
    alt: String(formData.get("alt") ?? ""),
    caption: String(formData.get("caption") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data foto tidak valid");
  const width = photoSize(formData.get("width"), 1600);
  const height = photoSize(formData.get("height"), 2000);

  const gallery = await prisma.gallery.findUnique({
    where: { id: parsed.data.galleryId },
    select: { id: true, kategori: true, sampul: true },
  });
  if (!gallery) throw new Error("Galeri tidak ditemukan");
  const last = await prisma.photo.findFirst({
    where: { galleryId: gallery.id },
    orderBy: { urutan: "desc" },
    select: { urutan: true },
  });

  const photo = await prisma.photo.create({
    data: {
      galleryId: gallery.id,
      src: parsed.data.src,
      alt: parsed.data.alt,
      caption: parsed.data.caption || null,
      width,
      height,
      urutan: (last?.urutan ?? -1) + 1,
    },
  });
  if (!gallery.sampul) {
    await prisma.gallery.update({ where: { id: gallery.id }, data: { sampul: photo.src } });
  }
  await log("Tambah foto galeri", "Photo", photo.id);
  revalidatePortfolio(gallery.kategori);
}

const photoUpdateSchema = z.object({
  id: z.string().min(1, "Foto tidak valid"),
  alt: z.string().trim().min(3, "Alt text minimal 3 karakter").max(200, "Alt text maksimal 200 karakter"),
  caption: z.string().trim().max(200, "Caption maksimal 200 karakter"),
});

export async function updatePhoto(formData: FormData) {
  await requireContentEditor();
  const parsed = photoUpdateSchema.safeParse({
    id: String(formData.get("id") ?? ""),
    alt: String(formData.get("alt") ?? ""),
    caption: String(formData.get("caption") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data foto tidak valid");

  const photo = await prisma.photo.findUnique({
    where: { id: parsed.data.id },
    include: { gallery: { select: { id: true, kategori: true } } },
  });
  if (!photo) throw new Error("Foto tidak ditemukan");

  await prisma.photo.update({
    where: { id: photo.id },
    data: { alt: parsed.data.alt, caption: parsed.data.caption || null },
  });
  await log("Perbarui foto galeri", "Photo", photo.id);
  revalidatePortfolio(photo.gallery.kategori);
}

export async function deletePhoto(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const photo = await prisma.photo.findUnique({
    where: { id },
    include: { gallery: { select: { id: true, kategori: true, sampul: true } } },
  });
  if (!photo) return;

  await prisma.photo.delete({ where: { id: photo.id } });
  if (photo.gallery.sampul === photo.src) {
    await prisma.gallery.update({ where: { id: photo.gallery.id }, data: { sampul: null } });
  }
  await log("Hapus foto galeri", "Photo", photo.id);
  revalidatePortfolio(photo.gallery.kategori);
}

/** Swaps urutan with the neighbour inside the same gallery. */
export async function movePhoto(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("arah") ?? "") === "naik" ? -1 : 1;
  const photo = await prisma.photo.findUnique({
    where: { id },
    include: { gallery: { select: { kategori: true } } },
  });
  if (!photo) return;

  const rows = await prisma.photo.findMany({
    where: { galleryId: photo.galleryId },
    orderBy: [{ urutan: "asc" }, { createdAt: "asc" }],
  });
  const index = rows.findIndex((row) => row.id === photo.id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return;

  await prisma.$transaction([
    prisma.photo.update({ where: { id: rows[index].id }, data: { urutan: rows[target].urutan } }),
    prisma.photo.update({ where: { id: rows[target].id }, data: { urutan: rows[index].urutan } }),
  ]);
  revalidatePortfolio(photo.gallery.kategori);
}

export async function setPhotoCover(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const photo = await prisma.photo.findUnique({
    where: { id },
    include: { gallery: { select: { id: true, kategori: true, status: true } } },
  });
  if (!photo) throw new Error("Foto tidak ditemukan");

  await prisma.gallery.update({ where: { id: photo.galleryId }, data: { sampul: photo.src } });
  await log("Pilih sampul galeri", "Gallery", photo.galleryId);
  revalidatePortfolio(photo.gallery.kategori);
}

/* ------------------------------------------------------------------ */
/* Price catalog: packages and add-ons                                 */
/* ------------------------------------------------------------------ */

function revalidateCatalog(kategori?: string) {
  updateTag("public-content");
  revalidatePath("/");
  revalidatePath("/layanan");
  revalidatePath("/dashboard/manage/layanan");
  revalidatePath("/dashboard/bookings/baru");
  if (kategori) revalidatePath(`/portofolio/${kategori}`);
}

const catalogNumber = (min: number, max: number, label: string) =>
  z.coerce
    .number({ error: `${label} harus angka` })
    .int(`${label} harus bilangan bulat`)
    .min(min, `${label} minimal ${min}`)
    .max(max, `${label} maksimal ${max}`);

const optionalNumber = (min: number, max: number, label: string) =>
  z.preprocess(
    (value) => (value === "" || value === null || value === undefined ? null : value),
    z.coerce
      .number({ error: `${label} harus angka` })
      .int(`${label} harus bilangan bulat`)
      .min(min, `${label} minimal ${min}`)
      .max(max, `${label} maksimal ${max}`)
      .nullable(),
  );

const packageFormSchema = z.object({
  kategori: z.string().regex(CATEGORY_SLUG_RE, "Kategori tidak valid"),
  nama: z.string().trim().min(2, "Nama paket minimal 2 karakter").max(80, "Nama paket maksimal 80 karakter"),
  harga: catalogNumber(0, 2_000_000_000, "Harga"),
  hargaCoret: optionalNumber(1, 2_000_000_000, "Harga coret"),
  promoBerakhir: z.string().trim().max(10),
  durasiMenit: catalogNumber(15, 1440, "Durasi"),
  fotoEdit: catalogNumber(0, 2000, "File edit"),
  kostum: catalogNumber(0, 50, "Kostum"),
  maxOrang: catalogNumber(1, 100, "Maksimal orang"),
  populer: z.boolean(),
  tampil: z.boolean(),
  cetak: z
    .array(
      z.object({
        ukuran: z.string().trim().min(1, "Ukuran cetak wajib diisi").max(40),
        jumlah: catalogNumber(1, 1000, "Jumlah cetak"),
      }),
    )
    .max(12, "Maksimal 12 baris cetak"),
  fasilitas: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Label fasilitas wajib diisi").max(60),
        ada: z.boolean(),
      }),
    )
    .max(24, "Maksimal 24 fasilitas"),
});

const addOnFormSchema = z.object({
  nama: z.string().trim().min(2, "Nama add-on minimal 2 karakter").max(80, "Nama add-on maksimal 80 karakter"),
  harga: catalogNumber(0, 2_000_000_000, "Harga"),
  keterangan: z.string().trim().min(3, "Keterangan minimal 3 karakter").max(200, "Keterangan maksimal 200 karakter"),
});

function parseJsonArray(formData: FormData, key: string): unknown {
  const raw = String(formData.get(key) ?? "[]");
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error(`Format ${key} tidak valid`);
  }
}

function parsePackageForm(formData: FormData) {
  const parsed = packageFormSchema.safeParse({
    kategori: String(formData.get("kategori") ?? ""),
    nama: String(formData.get("nama") ?? ""),
    harga: String(formData.get("harga") ?? ""),
    hargaCoret: String(formData.get("hargaCoret") ?? ""),
    promoBerakhir: String(formData.get("promoBerakhir") ?? ""),
    durasiMenit: String(formData.get("durasiMenit") ?? ""),
    fotoEdit: String(formData.get("fotoEdit") ?? ""),
    kostum: String(formData.get("kostum") ?? ""),
    maxOrang: String(formData.get("maxOrang") ?? ""),
    populer: formData.get("populer") === "on",
    tampil: formData.get("tampil") === "on",
    cetak: parseJsonArray(formData, "cetak"),
    fasilitas: parseJsonArray(formData, "fasilitas"),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data paket tidak valid");
  const data = parsed.data;
  if (data.hargaCoret !== null && data.hargaCoret <= data.harga) {
    throw new Error("Harga coret harus lebih besar dari harga.");
  }
  if (data.hargaCoret !== null && !data.promoBerakhir) {
    throw new Error("Tanggal promo wajib diisi bila harga coret diisi.");
  }

  let promoBerakhir: Date | null = null;
  if (data.hargaCoret !== null) {
    promoBerakhir = new Date(`${data.promoBerakhir}T23:59:59+07:00`);
    if (Number.isNaN(promoBerakhir.getTime())) throw new Error("Tanggal promo tidak valid.");
  }

  return { ...data, promoBerakhir };
}

async function uniqueCatalogId(
  model: "package" | "addOn",
  base: string,
): Promise<string> {
  const seed = base.slice(0, 70) || "paket";
  for (let suffix = 1; suffix <= 50; suffix += 1) {
    const id = suffix === 1 ? seed : `${seed}-${suffix}`;
    const existing =
      model === "package"
        ? await prisma.package.findUnique({ where: { id }, select: { id: true } })
        : await prisma.addOn.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return id;
  }
  throw new Error("Nama terlalu mirip paket lain. Ubah sedikit.");
}

function packageChildren(data: ReturnType<typeof parsePackageForm>) {
  return {
    cetak: {
      create: data.cetak.map((item, index) => ({ ...item, urutan: index })),
    },
    fasilitas: {
      create: data.fasilitas.map((item, index) => ({ ...item, urutan: index })),
    },
  };
}

export async function createPackage(formData: FormData) {
  await requireContentEditor();
  const data = parsePackageForm(formData);
  await assertCategoryExists(data.kategori);
  const id = await uniqueCatalogId("package", `${data.kategori}-${slugify(data.nama)}`);
  const last = await prisma.package.findFirst({ orderBy: { urutan: "desc" }, select: { urutan: true } });

  await prisma.package.create({
    data: {
      id,
      kategori: data.kategori,
      nama: data.nama,
      harga: data.harga,
      hargaCoret: data.hargaCoret,
      promoBerakhir: data.promoBerakhir,
      durasiMenit: data.durasiMenit,
      fotoEdit: data.fotoEdit,
      kostum: data.kostum,
      maxOrang: data.maxOrang,
      populer: data.populer,
      tampil: data.tampil,
      urutan: (last?.urutan ?? -1) + 1,
      ...packageChildren(data),
    },
  });
  await log("Tambah paket", "Package", id);
  revalidateCatalog(data.kategori);
}

export async function updatePackage(formData: FormData) {
  await requireContentEditor();
  const data = parsePackageForm(formData);
  await assertCategoryExists(data.kategori);
  const id = String(formData.get("id") ?? "");
  const current = await prisma.package.findUnique({ where: { id }, select: { id: true, kategori: true } });
  if (!current) throw new Error("Paket tidak ditemukan");

  await prisma.package.update({
    where: { id: current.id },
    data: {
      kategori: data.kategori,
      nama: data.nama,
      harga: data.harga,
      hargaCoret: data.hargaCoret,
      promoBerakhir: data.promoBerakhir,
      durasiMenit: data.durasiMenit,
      fotoEdit: data.fotoEdit,
      kostum: data.kostum,
      maxOrang: data.maxOrang,
      populer: data.populer,
      tampil: data.tampil,
      cetak: { deleteMany: {}, create: data.cetak.map((item, index) => ({ ...item, urutan: index })) },
      fasilitas: {
        deleteMany: {},
        create: data.fasilitas.map((item, index) => ({ ...item, urutan: index })),
      },
    },
  });
  await log("Perbarui paket", "Package", current.id);
  revalidateCatalog(current.kategori);
  if (current.kategori !== data.kategori) revalidateCatalog(data.kategori);
}

export async function deletePackage(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const row = await prisma.package.findUnique({ where: { id }, select: { id: true, kategori: true } });
  if (!row) return;

  await prisma.package.delete({ where: { id: row.id } });
  await log("Hapus paket", "Package", row.id);
  revalidateCatalog(row.kategori);
}

export async function createAddOn(formData: FormData) {
  await requireContentEditor();
  const parsed = addOnFormSchema.safeParse({
    nama: String(formData.get("nama") ?? ""),
    harga: String(formData.get("harga") ?? ""),
    keterangan: String(formData.get("keterangan") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data add-on tidak valid");

  const id = await uniqueCatalogId("addOn", `addon-${slugify(parsed.data.nama)}`);
  const last = await prisma.addOn.findFirst({ orderBy: { urutan: "desc" }, select: { urutan: true } });
  await prisma.addOn.create({ data: { id, ...parsed.data, urutan: (last?.urutan ?? -1) + 1 } });
  await log("Tambah add-on", "AddOn", id);
  revalidateCatalog();
}

export async function updateAddOn(formData: FormData) {
  await requireContentEditor();
  const parsed = addOnFormSchema.safeParse({
    nama: String(formData.get("nama") ?? ""),
    harga: String(formData.get("harga") ?? ""),
    keterangan: String(formData.get("keterangan") ?? ""),
  });
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data add-on tidak valid");
  const id = String(formData.get("id") ?? "");
  const current = await prisma.addOn.findUnique({ where: { id }, select: { id: true } });
  if (!current) throw new Error("Add-on tidak ditemukan");

  await prisma.addOn.update({ where: { id: current.id }, data: parsed.data });
  await log("Perbarui add-on", "AddOn", current.id);
  revalidateCatalog();
}

export async function deleteAddOn(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const row = await prisma.addOn.findUnique({ where: { id }, select: { id: true } });
  if (!row) return;

  await prisma.addOn.delete({ where: { id: row.id } });
  await log("Hapus add-on", "AddOn", row.id);
  revalidateCatalog();
}

/* ------------------------------------------------------------------ */
/* Studio & fasilitas                                                  */
/* ------------------------------------------------------------------ */

function studioKind(formData: FormData): StudioKind {
  const value = String(formData.get("kind") ?? "");
  if (!(STUDIO_KINDS as readonly string[]).includes(value)) throw new Error("Jenis konten tidak valid");
  return value as StudioKind;
}

function parseStudioItem(kind: StudioKind, formData: FormData, itemId: string, itemUrutan: number): StudioItem {
  const common = {
    id: itemId,
    urutan: itemUrutan,
    tampil: formData.get("tampil") === "on",
    nama: String(formData.get("nama") ?? ""),
    foto: normaliseStudioPhoto(String(formData.get("foto") ?? "")),
  };

  let candidate: unknown;
  switch (kind) {
    case "ruang":
      candidate = {
        ...common,
        deskripsi: String(formData.get("deskripsi") ?? ""),
        ukuran: String(formData.get("ukuran") ?? ""),
        kapasitas: Number(formData.get("kapasitas") ?? 0),
        jam: String(formData.get("jam") ?? ""),
        dapatDipesan: formData.get("dapatDipesan") === "on",
      };
      break;
    case "tema":
      candidate = {
        ...common,
        deskripsi: String(formData.get("deskripsi") ?? ""),
        tag: String(formData.get("tag") ?? ""),
      };
      break;
    case "properti":
      candidate = {
        ...common,
        tag: String(formData.get("tag") ?? ""),
        jumlah: Number(formData.get("jumlah") ?? 0),
      };
      break;
    case "peralatan":
      candidate = {
        ...common,
        keterangan: String(formData.get("keterangan") ?? ""),
        jumlah: Number(formData.get("jumlah") ?? 0),
        tersedia: formData.get("tersedia") === "on",
      };
      break;
  }

  const schema =
    kind === "ruang"
      ? studioRoomSchema
      : kind === "tema"
        ? studioSetSchema
        : kind === "properti"
          ? studioPropSchema
          : studioEquipmentSchema;
  const parsed = schema.safeParse(candidate);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data studio tidak valid");
  return parsed.data as StudioItem;
}

function revalidateStudio() {
  updateTag("public-content");
  revalidatePath("/studio");
  revalidatePath("/dashboard/manage/studio");
}

export async function createStudioItem(formData: FormData) {
  await requireContentEditor();
  const kind = studioKind(formData);
  const item = parseStudioItem(kind, formData, randomUUID(), 0);

  await mutateStudioData((current) => addStudioEntry(current, kind, item));

  await log(`Tambah ${STUDIO_KIND_LABEL[kind].toLowerCase()}`, "Studio", item.id);
  revalidateStudio();
}

export async function updateStudioItem(formData: FormData) {
  await requireContentEditor();
  const kind = studioKind(formData);
  const id = String(formData.get("id") ?? "");
  const item = parseStudioItem(kind, formData, id, 0);

  await mutateStudioData((current) => replaceStudioEntry(current, kind, item));

  await log(`Perbarui ${STUDIO_KIND_LABEL[kind].toLowerCase()}`, "Studio", id);
  revalidateStudio();
}

export async function deleteStudioItem(formData: FormData) {
  await requireContentEditor();
  const kind = studioKind(formData);
  const id = String(formData.get("id") ?? "");
  let removed = false;

  await mutateStudioData((current) => {
    const next = removeStudioEntry(current, kind, id);
    removed = next !== current;
    return next;
  });

  if (!removed) return;
  await log(`Hapus ${STUDIO_KIND_LABEL[kind].toLowerCase()}`, "Studio", id);
  revalidateStudio();
}

export async function moveStudioItem(formData: FormData) {
  await requireContentEditor();
  const kind = studioKind(formData);
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("arah") ?? "") === "naik" ? -1 : 1;

  await mutateStudioData((current) => reorderStudioEntry(current, kind, id, direction));

  revalidateStudio();
}

/* ------------------------------------------------------------------ */
/* Public page content (site_settings JSON documents)                  */
/* ------------------------------------------------------------------ */

function payload(formData: FormData): unknown {
  const raw = String(formData.get("payload") ?? "");
  if (!raw || raw.length > 500_000) throw new Error("Data konten tidak valid");
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Data konten tidak valid");
  }
}

function assertParsed<T>(
  schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false; error: { issues: { message: string }[] } } },
  value: unknown,
): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data konten tidak valid");
  return parsed.data;
}

function refreshContent(paths: string[]) {
  updateTag("public-content");
  for (const path of paths) revalidatePath(path);
}

export async function saveSiteProfile(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(siteProfileSchema, payload(formData));
  await writeContentSetting(contentKeys.site, data);
  await log("Perbarui identitas situs", "SiteSetting", contentKeys.site);
  refreshContent(["/", "/kontak", "/studio", "/tentang-kami", "/dashboard/manage/kontak"]);
}

export async function saveHomeContent(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(homeSchema, payload(formData));
  await writeContentSetting(contentKeys.home, data);
  await log("Perbarui halaman beranda", "SiteSetting", contentKeys.home);
  refreshContent(["/", "/dashboard/manage/beranda"]);
}

export async function saveAboutContent(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(aboutSchema, payload(formData));
  await writeContentSetting(contentKeys.about, data);
  await log("Perbarui halaman tentang kami", "SiteSetting", contentKeys.about);
  refreshContent(["/tentang-kami", "/dashboard/manage/tentang"]);
}

export async function saveFaqContent(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(faqContentSchema, payload(formData));
  await writeContentSetting(contentKeys.faq, data);
  await log("Perbarui FAQ", "SiteSetting", contentKeys.faq);
  refreshContent(["/faq", "/kontak", "/", "/dashboard/manage/faq"]);
}

export async function saveLegalDoc(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(legalDocSchema, payload(formData));
  const today = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  const doc: EditableLegalDoc = { ...data, diperbarui: today };
  const key = doc.slug === "syarat-ketentuan" ? contentKeys.terms : contentKeys.privacy;
  await writeContentSetting(key, doc);
  await log("Perbarui dokumen hukum", "SiteSetting", key);
  refreshContent([`/${doc.slug}`, "/dashboard/manage/faq"]);
}

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

const postBlockSchema = z.object({
  tipe: z.enum(["p", "h2", "callout"]),
  teks: z.string().trim().min(1, "Blok artikel tidak boleh kosong").max(5000),
});

const postPayloadSchema = z.object({
  id: z.string().trim().max(80).optional(),
  judul: z.string().trim().min(4, "Judul minimal 4 karakter").max(160),
  slug: z.string().trim().max(90).optional().default(""),
  kategori: z.string().trim().min(2, "Kategori wajib diisi").max(60),
  ringkas: z.string().trim().min(20, "Ringkasan minimal 20 karakter").max(320),
  isi: z.array(postBlockSchema).min(1, "Artikel minimal punya satu blok").max(200),
  sampul: z.string().trim().max(500),
  sampulAlt: z.string().trim().min(2, "Alt sampul wajib diisi").max(200),
  seoTitle: z.string().trim().max(70, "Meta title maksimal 70 karakter").optional().default(""),
  seoDescription: z.string().trim().max(200, "Meta description maksimal 200 karakter").optional().default(""),
  seoImage: z.string().trim().max(500).optional().default(""),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]),
  publishedAt: z.string().trim().max(40).optional().default(""),
});

async function uniquePostSlug(base: string, excludeId?: string): Promise<string> {
  const seed = slugify(base) || "artikel";
  for (let suffix = 1; suffix <= 50; suffix++) {
    const candidate = suffix === 1 ? seed : `${seed}-${suffix}`;
    const existing = await prisma.post.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
  }
  throw new Error("Slug artikel tidak tersedia.");
}

export async function savePost(formData: FormData): Promise<{ id: string; slug: string }> {
  const user = await requireContentEditor();
  const data = assertParsed(postPayloadSchema, payload(formData));

  const sampul = data.sampul ? normalisePhotoSrc(data.sampul) : "";
  const seoImage = data.seoImage ? normalisePhotoSrc(data.seoImage) : "";
  const slug = await uniquePostSlug(data.slug || data.judul, data.id);
  const publishedAt = data.publishedAt ? jakartaDateTime(data.publishedAt) : null;
  if (publishedAt && Number.isNaN(publishedAt.getTime())) throw new Error("Tanggal terbit tidak valid");
  if (data.status === "SCHEDULED" && !publishedAt) throw new Error("Artikel terjadwal wajib punya tanggal terbit");
  if (data.status === "PUBLISHED" && !publishedAt) throw new Error("Artikel terbit wajib punya tanggal terbit");

  const base = {
    judul: data.judul,
    slug,
    kategori: data.kategori,
    ringkas: data.ringkas,
    isi: data.isi,
    sampul,
    sampulAlt: data.sampulAlt,
    seoTitle: data.seoTitle || null,
    seoDescription: data.seoDescription || null,
    seoImage: seoImage || null,
    status: data.status,
    publishedAt,
  };

  let id = data.id ?? "";
  if (id) {
    const current = await prisma.post.findUnique({ where: { id }, select: { slug: true } });
    if (!current) throw new Error("Artikel tidak ditemukan");
    await prisma.post.update({ where: { id }, data: base });
    await log("Perbarui artikel", "Post", id);
    refreshContent(["/blog", `/blog/${current.slug}`, `/blog/${slug}`, "/dashboard/manage/blog"]);
  } else {
    const created = await prisma.post.create({ data: { ...base, penulisId: user.id } });
    id = created.id;
    await log("Tambah artikel", "Post", created.id);
    refreshContent(["/blog", `/blog/${slug}`, "/dashboard/manage/blog"]);
  }
  return { id, slug };
}

export async function deletePost(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const post = await prisma.post.findUnique({ where: { id }, select: { slug: true } });
  if (!post) return;
  await prisma.post.delete({ where: { id } });
  await log("Hapus artikel", "Post", id);
  refreshContent(["/blog", `/blog/${post.slug}`, "/dashboard/manage/blog"]);
}

/* ------------------------------------------------------------------ */
/* Careers                                                             */
/* ------------------------------------------------------------------ */

const jobPayloadSchema = z.object({
  id: z.string().trim().max(80).optional(),
  posisi: z.string().trim().min(3, "Posisi minimal 3 karakter").max(120),
  slug: z.string().trim().max(90).optional().default(""),
  tipe: z.string().trim().min(2, "Tipe wajib diisi").max(60),
  lokasi: z.string().trim().min(2, "Lokasi wajib diisi").max(120),
  ditutup: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal tutup tidak valid"),
  ringkas: z.string().trim().min(20, "Ringkasan minimal 20 karakter").max(320),
  deskripsi: z.string().trim().min(20, "Deskripsi minimal 20 karakter").max(8000),
  status: z.enum(["DRAFT", "OPEN", "CLOSED"]),
});

async function uniqueJobSlug(base: string, excludeId?: string): Promise<string> {
  const seed = slugify(base) || "lowongan";
  for (let suffix = 1; suffix <= 50; suffix++) {
    const candidate = suffix === 1 ? seed : `${seed}-${suffix}`;
    const existing = await prisma.job.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
  }
  throw new Error("Slug lowongan tidak tersedia.");
}

export async function saveJob(formData: FormData): Promise<{ id: string; slug: string }> {
  await requireContentEditor();
  const data = assertParsed(jobPayloadSchema, payload(formData));
  const slug = await uniqueJobSlug(data.slug || data.posisi, data.id);
  const ditutup = dateOnly(data.ditutup);

  const base = {
    posisi: data.posisi,
    slug,
    tipe: data.tipe,
    lokasi: data.lokasi,
    ditutup,
    ringkas: data.ringkas,
    deskripsi: data.deskripsi,
    status: data.status,
  };

  let id = data.id ?? "";
  if (id) {
    const current = await prisma.job.findUnique({ where: { id }, select: { slug: true } });
    if (!current) throw new Error("Lowongan tidak ditemukan");
    await prisma.job.update({ where: { id }, data: base });
    await log("Perbarui lowongan", "Job", id);
    refreshContent(["/karier", `/karier/${current.slug}`, `/karier/${slug}`, "/dashboard/manage/karier"]);
  } else {
    const created = await prisma.job.create({ data: base });
    id = created.id;
    await log("Tambah lowongan", "Job", created.id);
    refreshContent(["/karier", `/karier/${slug}`, "/dashboard/manage/karier"]);
  }
  return { id, slug };
}

export async function deleteJob(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const job = await prisma.job.findUnique({ where: { id }, select: { slug: true } });
  if (!job) return;
  await prisma.job.delete({ where: { id } });
  await log("Hapus lowongan", "Job", id);
  refreshContent(["/karier", `/karier/${job.slug}`, "/dashboard/manage/karier"]);
}

export async function updateApplicantStatus(formData: FormData) {
  const user = await requireUser();
  if (user.role === "EDITOR") throw new Error("Tidak punya akses");
  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  const allowed = ["SCREENING", "TEST", "INTERVIEW", "OFFER", "HIRED", "REJECTED"] as const;
  if (!(allowed as readonly string[]).includes(status)) throw new Error("Status pelamar tidak valid");
  const applicant = await prisma.applicant.findUnique({ where: { id }, select: { id: true } });
  if (!applicant) throw new Error("Pelamar tidak ditemukan");
  await prisma.applicant.update({ where: { id }, data: { status: status as (typeof allowed)[number] } });
  await log(`Ubah status pelamar ke ${status}`, "Applicant", id);
  revalidatePath("/dashboard/manage/karier");
}

/* ------------------------------------------------------------------ */
/* Testimonials and brands                                             */
/* ------------------------------------------------------------------ */

const testimonialPayloadSchema = z.object({
  id: z.string().trim().max(80).optional(),
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(120),
  sesi: z.string().trim().min(2, "Jenis sesi wajib diisi").max(80),
  kutipan: z.string().trim().min(10, "Kutipan minimal 10 karakter").max(2000),
  rating: z.coerce.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  status: z.enum(["PENDING", "APPROVED", "HIDDEN"]),
  tampilDiHome: z.boolean(),
});

export async function saveTestimonial(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(testimonialPayloadSchema, payload(formData));
  if (data.id) {
    const existing = await prisma.testimonial.findUnique({ where: { id: data.id }, select: { id: true } });
    if (!existing) throw new Error("Testimoni tidak ditemukan");
    await prisma.testimonial.update({
      where: { id: data.id },
      data: {
        nama: data.nama,
        sesi: data.sesi,
        kutipan: data.kutipan,
        rating: data.rating,
        status: data.status,
        tampilDiHome: data.tampilDiHome,
      },
    });
    await log("Perbarui testimoni", "Testimonial", data.id);
  } else {
    const created = await prisma.testimonial.create({
      data: {
        nama: data.nama,
        sesi: data.sesi,
        kutipan: data.kutipan,
        rating: data.rating,
        status: data.status,
        tampilDiHome: data.tampilDiHome,
      },
    });
    await log("Tambah testimoni", "Testimonial", created.id);
  }
  refreshContent(["/", "/testimoni", "/dashboard/manage/testimoni"]);
}

const brandPayloadSchema = z.object({
  id: z.string().trim().max(80).optional(),
  nama: z.string().trim().min(2, "Nama brand minimal 2 karakter").max(120),
  sektor: z.string().trim().max(80).default(""),
  logoUrl: z.string().trim().min(1, "Logo wajib diisi").max(500),
  studiKasus: z.string().trim().max(3000).default(""),
  hasil: z.string().trim().max(500).default(""),
});

export async function saveBrand(formData: FormData) {
  await requireContentEditor();
  const data = assertParsed(brandPayloadSchema, payload(formData));
  const logoUrl = normalisePhotoSrc(data.logoUrl);
  if (data.id) {
    const existing = await prisma.brand.findUnique({ where: { id: data.id }, select: { id: true } });
    if (!existing) throw new Error("Brand tidak ditemukan");
    await prisma.brand.update({
      where: { id: data.id },
      data: {
        nama: data.nama,
        sektor: data.sektor || null,
        logoUrl,
        studiKasus: data.studiKasus || null,
        hasil: data.hasil || null,
      },
    });
    await log("Perbarui brand", "Brand", data.id);
  } else {
    const last = await prisma.brand.findFirst({ orderBy: { urutan: "desc" }, select: { urutan: true } });
    const created = await prisma.brand.create({
      data: {
        nama: data.nama,
        sektor: data.sektor || null,
        logoUrl,
        studiKasus: data.studiKasus || null,
        hasil: data.hasil || null,
        urutan: (last?.urutan ?? -1) + 1,
      },
    });
    await log("Tambah brand", "Brand", created.id);
  }
  refreshContent(["/testimoni", "/dashboard/manage/testimoni"]);
}

export async function deleteBrand(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const brand = await prisma.brand.findUnique({ where: { id }, select: { id: true } });
  if (!brand) return;
  await prisma.brand.delete({ where: { id } });
  await log("Hapus brand", "Brand", id);
  refreshContent(["/testimoni", "/dashboard/manage/testimoni"]);
}

export async function moveBrand(formData: FormData) {
  await requireContentEditor();
  const id = String(formData.get("id") ?? "");
  const direction = String(formData.get("arah") ?? "") === "naik" ? -1 : 1;
  const rows = await prisma.brand.findMany({ orderBy: [{ urutan: "asc" }, { createdAt: "asc" }] });
  const index = rows.findIndex((row) => row.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= rows.length) return;

  const next = [...rows];
  [next[index], next[target]] = [next[target], next[index]];
  await prisma.$transaction(
    next.map((row, position) =>
      prisma.brand.update({ where: { id: row.id }, data: { urutan: position } }),
    ),
  );
  refreshContent(["/testimoni", "/dashboard/manage/testimoni"]);
}
