import { prisma } from "@/lib/prisma";
import {
  computeAvailability,
  occupiedStarts,
  packageDuration,
  suggestSlots,
  type Availability,
  type BookingFormInput,
} from "./booking";
import { ADDONS, type Package } from "@/lib/packages";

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

async function busySlots(
  tanggal: string,
  ruang: string,
  excludeId?: string,
): Promise<Set<string>> {
  const rows = await prisma.booking.findMany({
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
    busySlots(tanggal, ruang, excludeId),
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
    await busySlots(tanggal, ruang),
  );
}

/** Human-readable, gap-tolerant code: BKG-000124, BKG-000125, … */
async function nextKode(): Promise<string> {
  const last = await prisma.booking.findFirst({
    orderBy: { kode: "desc" },
    select: { kode: true },
  });
  const lastNumber = Number(last?.kode.replace(/\D/g, "") ?? 0);
  return `BKG-${String(lastNumber + 1).padStart(6, "0")}`;
}

/** Writes the booking the site created. The unique `kode` constraint is what
 *  catches two submissions racing for the same number; the loop retries with
 *  the next one. */
export async function createBooking(
  data: BookingFormInput,
  pkg: Package,
  price: { total: number; dp: number },
): Promise<string> {
  const email = data.email.toLowerCase();
  // Only keep ids the catalog knows, so the snapshot can't hold junk.
  // ponytail: addons live in JSON; move to a DB table when they become editable.
  const addons = data.addons.filter((id) => ADDONS.some((addon) => addon.id === id));

  const client = await prisma.client.upsert({
    where: { email },
    update: { nama: data.nama, whatsapp: data.whatsapp },
    create: { nama: data.nama, email, whatsapp: data.whatsapp },
  });

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const kode = await nextKode();
    try {
      await prisma.booking.create({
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
      return kode;
    } catch (error) {
      if ((error as { code?: string }).code !== "P2002") throw error;
    }
  }
  throw new Error("Gagal membuat nomor booking. Coba lagi.");
}
