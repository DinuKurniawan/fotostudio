import test from "node:test";
import assert from "node:assert/strict";

/** Runs only when DATABASE_URL is provided (`npm run test:db`, dev database).
 *  Needs a real connection because the point is the Prisma write path. */
const enabled = Boolean(process.env.DATABASE_URL);
const DATE = "2027-03-05";
const ROOM = "studio-a";
const EMAIL = "integration-booking@example.test";

test(
  "slot conflicts are recognised from the app signal and the DB index",
  { skip: enabled ? false : "DATABASE_URL tidak di-set" },
  async () => {
    const { SlotTakenError, isSlotConflict } = await import("./booking-store");
    assert.equal(isSlotConflict(new SlotTakenError()), true);
    assert.equal(
      isSlotConflict({ code: "P2002", message: "Unique constraint failed on the constraint: `bookings_kode_key`" }),
      false,
    );
    assert.equal(
      isSlotConflict({
        code: "P2002",
        meta: { driverAdapterError: { cause: { constraint: { index: "bookings_active_slot_key" } } } },
      }),
      true,
    );
  },
);

test(
  "public booking is persisted and blocks overlapping slots",
  { skip: enabled ? false : "DATABASE_URL tidak di-set" },
  async () => {
    const [{ createBooking, getAvailability }, { prisma }, { priceOf }] =
      await Promise.all([
        import("./booking-store"),
        import("./prisma"),
        import("./booking"),
      ]);

    const pkg = await prisma.package.findFirst({
      where: { id: "wedding-essential" },
      select: { id: true, nama: true, durasiMenit: true, harga: true, kategori: true },
    });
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

test(
  "blocking a date mid-flight stops the booking waiting on its room lock",
  { skip: enabled ? false : "DATABASE_URL tidak di-set" },
  async () => {
    const [
      { DateBlockedError, createBooking },
      { prisma },
      { priceOf },
      { Client },
    ] = await Promise.all([
      import("./booking-store"),
      import("./prisma"),
      import("./booking"),
      import("pg"),
    ]);

    const pkg = await prisma.package.findFirst({
      where: { id: "wedding-essential" },
      select: { id: true, nama: true, durasiMenit: true, harga: true, kategori: true },
    });
    assert.ok(pkg);
    const date = "2027-03-12";
    const email = "blocked-midflight@example.test";
    const day = new Date(`${date}T00:00:00.000Z`);
    const blocker = new Client({ connectionString: process.env.DATABASE_URL });
    await blocker.connect();

    try {
      // Hold the room-day lock the way blockDate does, then block the date and
      // release: the booking that queued behind the lock must see the block.
      await blocker.query("BEGIN");
      await blocker.query("SELECT pg_advisory_xact_lock(hashtext($1)::bigint)", [`booking:${date}:${ROOM}`]);

      const pending = createBooking(
        {
          paket: pkg.id,
          ruang: ROOM,
          tanggal: date,
          waktu: "09:00",
          addons: [],
          nama: "Blocked Midflight",
          whatsapp: "081234567890",
          email,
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

      await new Promise((resolve) => setTimeout(resolve, 500));
      await prisma.blockedDate.create({ data: { tanggal: day, alasan: "Integration test" } });
      await blocker.query("COMMIT");

      await assert.rejects(pending, (error: unknown) => error instanceof DateBlockedError);
      assert.equal(await prisma.booking.count({ where: { email } }), 0);
    } finally {
      await blocker.query("ROLLBACK").catch(() => {});
      await blocker.end();
      await prisma.blockedDate.deleteMany({ where: { tanggal: day } });
      await prisma.booking.deleteMany({ where: { email } });
      await prisma.client.deleteMany({ where: { email } });
      await prisma.$disconnect();
    }
  },
);
