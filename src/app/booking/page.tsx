import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { BookingWizard } from "@/components/public/booking-wizard";
import { BookingIntro } from "@/components/public/booking-intro";
import { isRoomId, type RoomId } from "@/lib/booking";
import { getPublicCategories } from "@/lib/public/queries";
import { getPaymentSettings, getBookingSettings } from "@/lib/settings-store";
import { listAddOns, listPackages } from "@/lib/packages-store";

export const metadata: Metadata = {
  title: "Pemesanan — Lenscraft Photography",
  description:
    "Pesan sesi foto: pilih paket, tanggal, dan jam yang tersedia, lalu bayar DP untuk mengunci slot.",
  alternates: { canonical: "/booking" },
  robots: { index: false, follow: true },
};

type Search = { paket?: string; layanan?: string; ruang?: string };

export default function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  return (
    <>
      <SiteHeader />
      <main className="bg-(--pub-sand-50)">
        <div className="border-b border-(--pub-sand-200) bg-(--pub-ink-900) pb-12 pt-28 text-white md:pb-16 md:pt-36">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <nav aria-label="Breadcrumb" className="reveal">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                <li>
                  <Link href="/" className="hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  Pemesanan
                </li>
              </ol>
            </nav>
            <h1 className="mt-5 font-display text-[clamp(32px,4vw,48px)] leading-[1.1]">
              Pesan sesi
            </h1>
            <p className="reveal mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
              Empat langkah, sekitar tiga menit. Slot yang kamu pilih ditahan sementara supaya
              tidak diambil orang lain.
            </p>
          </div>
        </div>

        <div className="reveal-on-scroll">
          <Suspense fallback={<div className="min-h-[520px]" aria-hidden="true" />}>
            <BookingBody searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function BookingBody({ searchParams }: { searchParams: Promise<Search> }) {
  const [params, packages, addons, categories, payment, bookingPolicy] = await Promise.all([
    searchParams,
    listPackages(),
    listAddOns(),
    getPublicCategories(),
    getPaymentSettings(),
    getBookingSettings(),
  ]);
  const visibleCategories = categories.filter((category) => category.tampil);
  const visibleSlugs = new Set(visibleCategories.map((category) => category.slug));
  const visiblePackages = packages.filter((pkg) => visibleSlugs.has(pkg.kategori));
  const paket =
    params.paket && visiblePackages.some((pkg) => pkg.id === params.paket)
      ? params.paket
      : undefined;
  const layanan = visibleCategories.some((category) => category.slug === params.layanan)
    ? params.layanan
    : undefined;
  const ruang: RoomId | undefined = params.ruang && isRoomId(params.ruang) ? params.ruang : undefined;

  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-12 md:px-10 md:py-16">
      <BookingIntro />
      <BookingWizard
        packages={visiblePackages}
        addons={addons}
        categories={visibleCategories.map((category) => ({
          slug: category.slug,
          name: category.name,
        }))}
        dpPercent={payment.dpPercent}
        maxPeople={bookingPolicy.maxPeople}
        holdMinutes={bookingPolicy.holdMinutes}
        closedWeekdays={bookingPolicy.closedWeekdays}
        payment={{
          bankName: payment.bankName,
          accountNumber: payment.accountNumber,
          accountHolder: payment.accountHolder,
          instructions: payment.instructions,
        }}
        initialPaket={paket}
        initialLayanan={layanan}
        initialRuang={ruang}
      />
    </div>
  );
}
