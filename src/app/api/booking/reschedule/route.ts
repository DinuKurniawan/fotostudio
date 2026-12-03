import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  SLOT_TX_OPTIONS,
  busySlots,
  getAvailability,
  isSlotConflict,
  packageDurationFor,
} from "@/lib/booking-store";
import {
  RESCHEDULE_CONFIG,
  occupiedStarts,
  rescheduleBlockedReason,
} from "@/lib/booking";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { getBookingSettings } from "@/lib/settings-store";
import { notifyStudio } from "@/lib/notify";

const kodeSchema = z.string().regex(/^BKG-\d{6}$/, "Format kode booking tidak valid.");
const lookupSchema = z.object({ kode: kodeSchema, email: z.email("Format email tidak valid.") });
const moveSchema = lookupSchema.extend({
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid."),
  waktu: z.string().regex(/^\d{2}:\d{2}$/, "Format waktu tidak valid."),
});

const dayOf = (date: Date) => date.toISOString().slice(0, 10);

function tooMany() {
  return NextResponse.json(
    { ok: false, message: "Terlalu banyak percobaan. Coba lagi nanti." },
    { status: 429 },
  );
}

/** GET /api/booking/reschedule?kode=&email= — booking detail for the move form.
 *  Code + email together act as the credential; both are required. */
export async function GET(request: Request) {
  if (!(await rateLimit(`reschedule-lookup:${clientKey(request)}`, 20, 3600))) return tooMany();

  const url = new URL(request.url);
  const parsed = lookupSchema.safeParse({
    kode: url.searchParams.get("kode") ?? "",
    email: url.searchParams.get("email") ?? "",
  });
  if (!parsed.success) {
    return NextResponse.json({ ok: false, message: "Kode booking dan email wajib diisi." }, { status: 400 });
  }

  const booking = await prisma.booking.findUnique({ where: { kode: parsed.data.kode } });
  if (!booking || booking.email.toLowerCase() !== parsed.data.email.toLowerCase()) {
    return NextResponse.json(
      { ok: false, message: "Kode booking dan email tidak cocok." },
      { status: 404 },
    );
  }

  const tanggal = dayOf(booking.tanggal);
  return NextResponse.json({
    ok: true,
    booking: {
      kode: booking.kode,
      nama: booking.nama,
      paketId: booking.paketId,
      paketNama: booking.paketNama,
      ruang: booking.ruang,
      tanggal,
      waktu: booking.waktu,
    },
    blockedReason: rescheduleBlockedReason(booking.status, tanggal, booking.waktu),
  });
}

/** POST /api/booking/reschedule — free, once, at least 48 hours before the session. */
export async function POST(request: Request) {
  if (!(await rateLimit(`reschedule:${clientKey(request)}`, 10, 3600))) return tooMany();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus JSON." }, { status: 400 });
  }

  const parsed = moveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 422 },
    );
  }
  const data = parsed.data;

  try {
    const booking = await prisma.booking.findUnique({ where: { kode: data.kode } });
    if (!booking || booking.email.toLowerCase() !== data.email.toLowerCase()) {
      return NextResponse.json(
        { ok: false, message: "Kode booking dan email tidak cocok." },
        { status: 404 },
      );
    }

    const currentTanggal = dayOf(booking.tanggal);
    const blocked = rescheduleBlockedReason(booking.status, currentTanggal, booking.waktu);
    if (blocked) return NextResponse.json({ ok: false, message: blocked }, { status: 409 });

    if (data.tanggal === currentTanggal && data.waktu === booking.waktu) {
      return NextResponse.json(
        { ok: false, message: "Pilih tanggal atau jam yang berbeda dari jadwal sekarang." },
        { status: 409 },
      );
    }

    const availability = await getAvailability(data.tanggal, booking.paketId, booking.ruang, booking.id);
    const slot = availability.slots.find((entry) => entry.waktu === data.waktu);
    if (!slot || slot.status !== "TERSEDIA") {
      return NextResponse.json(
        {
          ok: false,
          message: availability.closed
            ? availability.closed
            : `Slot ${data.waktu} sudah tidak tersedia.`,
        },
        { status: 409 },
      );
    }

    // Serialise moves of this booking (the once-only limit) and of the target
    // room-day (the slot), then re-check both inside the transaction.
    const step = (await getBookingSettings()).slotStepMinutes;
    const outcome = await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`reschedule:${booking.id}`})::bigint)`;
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`booking:${data.tanggal}:${booking.ruang}`})::bigint)`;

      const blockedTarget = await tx.blockedDate.findUnique({
        where: { tanggal: new Date(`${data.tanggal}T00:00:00.000Z`) },
        select: { id: true },
      });
      if (blockedTarget) return "blocked" as const;

      const used = await tx.activityLog.count({
        where: { bookingId: booking.id, aksi: { startsWith: "Jadwal ulang" } },
      });
      if (used >= RESCHEDULE_CONFIG.maxPerBooking) return "limit" as const;

      const busy = await busySlots(tx, data.tanggal, booking.ruang, booking.id, step);
      const wanted = occupiedStarts(
        data.waktu,
        await packageDurationFor(tx, booking.paketId, booking.paketNama),
        step,
      );
      if (wanted.some((start) => busy.has(start))) return "slot" as const;

      await tx.booking.update({
        where: { id: booking.id },
        data: { tanggal: new Date(`${data.tanggal}T00:00:00.000Z`), waktu: data.waktu },
      });
      await tx.activityLog.create({
        data: {
          actorNama: "Situs",
          aksi: `Jadwal ulang ke ${data.tanggal} ${data.waktu}`,
          entitas: "Booking",
          entitasId: booking.id,
          bookingId: booking.id,
        },
      });
      return "ok" as const;
    }, SLOT_TX_OPTIONS);

    if (outcome === "blocked") {
      return NextResponse.json(
        { ok: false, message: "Tanggal tersebut sudah diblokir studio. Pilih tanggal lain." },
        { status: 409 },
      );
    }
    if (outcome === "limit") {
      return NextResponse.json(
        { ok: false, message: "Jadwal ulang hanya bisa dilakukan satu kali." },
        { status: 409 },
      );
    }
    if (outcome === "slot") {
      return NextResponse.json(
        { ok: false, message: `Slot ${data.waktu} sudah tidak tersedia.` },
        { status: 409 },
      );
    }

    await notifyStudio(
      `Jadwal ulang ${booking.kode} (${booking.nama}): ${currentTanggal} ${booking.waktu} → ${data.tanggal} ${data.waktu}.`,
    );

    return NextResponse.json({ ok: true, tanggal: data.tanggal, waktu: data.waktu });
  } catch (error) {
    if (isSlotConflict(error)) {
      return NextResponse.json(
        { ok: false, message: `Slot ${data.waktu} sudah tidak tersedia.` },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, message: "Jadwal ulang gagal diproses. Coba lagi beberapa saat." },
      { status: 500 },
    );
  }
}
