import { NextResponse } from "next/server";
import {
  bookingFormSchema,
  normaliseWa,
  priceOf,
} from "@/lib/booking";
import {
  DateBlockedError,
  createBooking,
  getAvailability,
  isSlotConflict,
  suggestFreeSlots,
} from "@/lib/booking-store";
import { getPackage, listAddOns } from "@/lib/packages-store";
import { getPaymentSettings, getBookingSettings } from "@/lib/settings-store";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { notifyStudio } from "@/lib/notify";
import { verifyTurnstile } from "@/lib/turnstile";

export type CreateResult =
  | { ok: true; kode: string; total: number; dp: number }
  | {
      ok: false;
      errors?: Record<string, string>;
      message?: string;
      conflict?: { slots: string[] };
    };

/** The booking page URL is the POST referrer, so a missing client token can
 *  still recover `?utm_source=` on the same origin. */
function sourceFromReferer(request: Request): string {
  const referer = request.headers.get("referer");
  if (!referer) return "langsung";
  try {
    return new URL(referer).searchParams.get("utm_source") ?? "langsung";
  } catch {
    return "langsung";
  }
}

/** POST /api/booking — the server re-checks availability against the database
 *  before writing, so a stale tab can never double-book a slot. */
export async function POST(request: Request) {
  if (!(await rateLimit(`booking:${clientKey(request)}`, 10, 3600))) {
    return NextResponse.json(
      { ok: false, message: "Terlalu banyak percobaan booking. Coba lagi nanti." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus JSON." }, { status: 400 });
  }

  const parsed = bookingFormSchema.safeParse(body);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "");
      if (typeof key === "string" && !errors[key]) errors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const data = parsed.data;

  // Honeypot: accept silently so bots get no signal.
  if (data.honeypot) {
    const kode = `BKG-${String(Math.floor(Math.random() * 1_000_000)).padStart(6, "0")}`;
    return NextResponse.json({ ok: true, kode, total: 0, dp: 0 });
  }

  const pkg = await getPackage(data.paket);
  if (!pkg) {
    return NextResponse.json(
      { ok: false, errors: { paket: "Paket tidak ditemukan." } },
      { status: 422 },
    );
  }

  if (!(await verifyTurnstile(data.turnstileToken, request.headers.get("host") ?? undefined))) {
    return NextResponse.json(
      { ok: false, message: "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi." },
      { status: 422 },
    );
  }

  try {
    const availability = await getAvailability(data.tanggal, data.paket, data.ruang);
    const slot = availability.slots.find((entry) => entry.waktu === data.waktu);
    if (!slot || slot.status !== "TERSEDIA") {
      const suggestions = await suggestFreeSlots(data.tanggal, data.paket, data.ruang, data.waktu);
      return NextResponse.json(
        {
          ok: false,
          conflict: { slots: suggestions },
          message: slot
            ? `Slot ${data.waktu} sudah tidak tersedia.`
            : `Slot ${data.waktu} di luar jam operasional.`,
        },
        { status: 409 },
      );
    }

    const addons = await listAddOns();
    const addonTotal = addons
      .filter((addon) => data.addons.includes(addon.id))
      .reduce((sum, addon) => sum + addon.harga, 0);
    const paymentSettings = await getPaymentSettings();
    const bookingPolicy = await getBookingSettings();
    const { total, dp } = priceOf(pkg, addonTotal, paymentSettings.dpPercent);

    const kode = await createBooking(
      {
        ...data,
        whatsapp: normaliseWa(data.whatsapp),
        sumber: data.sumber || sourceFromReferer(request),
      },
      pkg,
      { total, dp },
    );

    await notifyStudio(
      `Booking baru ${kode}: ${data.nama} — ${pkg.nama}, ${data.tanggal} ${data.waktu} (${data.ruang}). Total Rp ${total.toLocaleString("id-ID")}, DP Rp ${dp.toLocaleString("id-ID")}.`,
    );

    return NextResponse.json({ ok: true, kode, total, dp, holdMinutes: bookingPolicy.holdMinutes });
  } catch (error) {
    if (error instanceof DateBlockedError) {
      return NextResponse.json(
        { ok: false, message: "Tanggal tersebut sudah diblokir studio. Pilih tanggal lain." },
        { status: 409 },
      );
    }
    if (isSlotConflict(error)) {
      const suggestions = await suggestFreeSlots(data.tanggal, data.paket, data.ruang, data.waktu);
      return NextResponse.json(
        {
          ok: false,
          conflict: { slots: suggestions },
          message: "Slot tersebut baru saja diambil. Pilih jam lain.",
        },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { ok: false, message: "Booking gagal disimpan. Coba lagi beberapa saat." },
      { status: 500 },
    );
  }
}
