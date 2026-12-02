import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import {
  computeAvailability,
  occupiedStarts,
  packageDuration,
  suggestSlots,
  type Availability,
  type BookingFormInput,
} from "./booking";
import { ADDONS, type Package } from "@/lib/packages";

type Db = Prisma.TransactionClient;

/** Thrown when a slot was taken between the page's availability check and the
 *  insert. Writers on the same room-day are serialised by an advisory lock. */
export class SlotTakenError extends Error {
  constructor() {
    super("Slot sudah diambil booking lain.");
    this.name = "SlotTakenError";
  }
}

/** Thrown when the studio blocked the date after the page's availability check. */
export class DateBlockedError extends Error {
  constructor() {
    super("Tanggal diblokir studio.");
    this.name = "DateBlockedError";
  }
}

export function slotLockKey(tanggal: string, ruang: string): string {
  return `booking:${tanggal}:${ruang}`;
}

/** Writers queue on an advisory lock, so allow more than Prisma's 5s default
 *  before the transaction is aborted. */
export const SLOT_TX_OPTIONS = { maxWait: 5_000, timeout: 15_000 } as const;

/** True for the advisory-lock signal and for the partial unique index that
 *  backs it, so every writer can answer with the same 409/validation message. */
export function isSlotConflict(error: unknown): boolean {
  if (error instanceof SlotTakenError) return true;
  if (typeof error !== "object" || error === null) return false;
  const candidate = error as { code?: string; message?: string; meta?: unknown };
  if (candidate.code !== "P2002") return false;
  const raw = `${candidate.message ?? ""} ${JSON.stringify(candidate.meta ?? {})}`;
  return raw.includes("bookings_active_slot_key");
}

/** A PENDING booking stops holding its slot after 24 hours, matching the copy
 *  on the confirmation screen. */
const PENDING_HOLD_MS = 24 * 60 * 60 * 1000;

/** @db.Date stores UTC midnight; a Jakarta offset would shift the day back. */
function dayOf(value: string): Date {
  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("Tanggal tidak valid");
  }
  return date;
}

/** Re-checked inside every write transaction, because a block can land while a
 *  visitor is still on the form. */
export async function isDateBlocked(db: Db, tanggal: string): Promise<boolean> {
  const row = await db.blockedDate.findUnique({
    where: { tanggal: dayOf(tanggal) },
    select: { id: true },
  });
  return Boolean(row);
}

export async function busySlots(
  db: Db,
  tanggal: string,
  ruang: string,
  excludeId?: string,
): Promise<Set<string>> {
  const rows = await db.booking.findMany({
    where: {
      tanggal: dayOf(tanggal),
      ruang,
      ...(excludeId ? { id: { not: excludeId } } : {}),
      OR: [
        { status: { in: ["CONFIRMED", "IN_PROGRESS", "COMPLETED"] } },
        { status: "PENDING", createdAt: { gte: new Date(Date.now() - PENDING_HOLD_MS) } },
      ],
    },
    select: { waktu: true, paketId: true, paketNama: true },
  });
  const busy = new Set<string>();
  for (const row of rows) {
    for (const start of occupiedStarts(row.waktu, packageDuration(row.paketId, row.paketNama))) {
      busy.add(start);
    }
  }
  return busy;
}

export async function getAvailability(
  tanggal: string,
  paketId: string,
  ruang: string,
  /** The booking being moved still blocks its old slot; leave it out. */
  excludeId?: string,
): Promise<Availability> {
  const [busy, blocked] = await Promise.all([
    busySlots(prisma, tanggal, ruang, excludeId),
    prisma.blockedDate.findUnique({ where: { tanggal: dayOf(tanggal) }, select: { id: true } }),
  ]);
  return computeAvailability(tanggal, paketId, ruang, new Date(), busy, Boolean(blocked));
}

export async function suggestFreeSlots(
  tanggal: string,
  paketId: string,
  ruang: string,
  waktu: string,
): Promise<string[]> {
  return suggestSlots(
    tanggal,
    paketId,
    ruang,
    waktu,
    new Date(),
    await busySlots(prisma, tanggal, ruang),
  );
}

/** Human-readable, gap-tolerant code: BKG-000124, BKG-000125, … */
export async function nextKode(db: Db): Promise<string> {
  const last = await db.booking.findFirst({
    orderBy: { kode: "desc" },
    select: { kode: true },
  });
  const lastNumber = Number(last?.kode.replace(/\D/g, "") ?? 0);
  return `BKG-${String(lastNumber + 1).padStart(6, "0")}`;
}

/** Writes the booking the site created. Writers for the same room-day are
 *  serialised by an advisory lock, then the slot is re-checked inside the
 *  transaction, so two submissions cannot both take it. The unique `kode`
 *  constraint still catches number collisions; the loop retries with the next. */
export async function createBooking(
  data: BookingFormInput,
  pkg: Package,
  price: { total: number; dp: number },
): Promise<string> {
  const email = data.email.toLowerCase();
  // Only keep ids the catalog knows, so the snapshot can't hold junk.
  // ponytail: addons live in JSON; move to a DB table when they become editable.
  const addons = data.addons.filter((id) => ADDONS.some((addon) => addon.id === id));
  const wanted = occupiedStarts(data.waktu, packageDuration(pkg.id, pkg.nama));

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const kode = await nextKode(prisma);
    try {
      await prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${slotLockKey(data.tanggal, data.ruang)})::bigint)`;

        const busy = await busySlots(tx, data.tanggal, data.ruang);
        if (wanted.some((start) => busy.has(start))) throw new SlotTakenError();
        if (await isDateBlocked(tx, data.tanggal)) throw new DateBlockedError();

        const client = await tx.client.upsert({
          where: { email },
          update: { nama: data.nama, whatsapp: data.whatsapp },
          create: { nama: data.nama, email, whatsapp: data.whatsapp },
        });

        await tx.booking.create({
          data: {
            kode,
            clientId: client.id,
            nama: data.nama,
            email,
            whatsapp: data.whatsapp,
            paketId: pkg.id,
            paketNama: pkg.nama,
            kategori: pkg.kategori,
            tanggal: dayOf(data.tanggal),
            waktu: data.waktu,
            ruang: data.ruang,
            jumlahOrang: data.jumlahOrang,
            addons,
            total: price.total,
            dp: price.dp,
            catatan: data.catatan || null,
            kodePromo: data.kodePromo || null,
          },
        });
      }, SLOT_TX_OPTIONS);
      return kode;
    } catch (error) {
      if (isSlotConflict(error)) throw new SlotTakenError();
      if ((error as { code?: string }).code !== "P2002") throw error;
    }
  }
  throw new Error("Gagal membuat nomor booking. Coba lagi.");
}
