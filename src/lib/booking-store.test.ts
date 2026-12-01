import test from "node:test";
import assert from "node:assert/strict";

/** Runs only when DATABASE_URL is provided (`npm run test:db`, dev database).
 *  Needs a real connection because the point is the Prisma write path. */
const enabled = Boolean(process.env.DATABASE_URL);
const DATE = "2027-03-05";
const ROOM = "studio-a";
const EMAIL = "integration-booking@example.test";

test(
  "public booking is persisted and blocks overlapping slots",
  { skip: enabled ? false : "DATABASE_URL tidak di-set" },
  async () => {
    const [{ createBooking, getAvailability }, { prisma }, { packageById }, { priceOf }] =
      await Promise.all([
        import("./booking-store"),
        import("./prisma"),
        import("./packages"),
        import("./booking"),
      ]);

    const pkg = packageById("wedding-essential");
    assert.ok(pkg);

    let kode: string | null = null;
    try {
      kode = await createBooking(
        {
          paket: pkg.id,
          ruang: ROOM,
          tanggal: DATE,
          waktu: "09:00",
          addons: [],
          nama: "Integration Booking",
          whatsapp: "081234567890",
          email: EMAIL,
          jumlahOrang: 2,
          catatan: "",
          kodePromo: "",
          setuju: "ya",
          turnstileToken: "",
          honeypot: "",
        },
        pkg,
        priceOf(pkg, 0),
      );

      assert.match(kode, /^BKG-\d{6}$/);
      const row = await prisma.booking.findUnique({ where: { kode } });
      assert.ok(row);
      assert.equal(row.status, "PENDING");
      assert.equal(row.paymentStatus, "UNPAID");
      assert.equal(row.paketNama, pkg.nama);
      assert.equal(row.dp, Math.round(pkg.harga * 0.3));

      const client = await prisma.client.findUnique({ where: { email: EMAIL } });
      assert.ok(client);

      const availability = await getAvailability(DATE, pkg.id, ROOM);
      assert.equal(availability.slots.find((slot) => slot.waktu === "09:00")?.status, "PENUH");
      assert.equal(availability.slots.find((slot) => slot.waktu === "09:30")?.status, "PENUH");
    } finally {
      if (kode) {
        const row = await prisma.booking.findUnique({ where: { kode } });
        if (row) await prisma.booking.delete({ where: { id: row.id } });
      }
      await prisma.client.deleteMany({ where: { email: EMAIL } });
      await prisma.$disconnect();
    }
  },
);
