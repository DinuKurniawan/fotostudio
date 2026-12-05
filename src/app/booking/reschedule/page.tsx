import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { RescheduleForm } from "./reschedule-form";
import { getBookingSettings } from "@/lib/settings-store";

export const metadata: Metadata = {
  title: "Jadwal ulang — Lenscraft Photography",
  description: "Pindahkan jadwal sesi foto yang sudah dipesan.",
  alternates: { canonical: "/booking/reschedule" },
  robots: { index: false, follow: false },
};

type Search = { kode?: string };

export default function ReschedulePage({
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
                  Jadwal ulang
                </li>
              </ol>
            </nav>
            <h1 className="mt-5 font-display text-[clamp(32px,4vw,48px)] leading-[1.1]">
              Jadwal ulang sesi
            </h1>
            <p className="reveal mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
              Gratis satu kali, paling lambat dua hari sebelum sesi. Masukkan kode booking dan email
              yang dipakai saat memesan.
            </p>
          </div>
        </div>

        <div className="reveal-on-scroll mx-auto w-full max-w-[1200px] px-6 py-12 md:px-10 md:py-16">
          <Suspense fallback={<div className="min-h-[320px]" aria-hidden="true" />}>
            <RescheduleBody searchParams={searchParams} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

async function RescheduleBody({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const policy = await getBookingSettings();
  const kode = params.kode?.toUpperCase() ?? "";
  return (
    <RescheduleForm
      initialKode={kode}
      closedWeekdays={policy.closedWeekdays}
      holdMinutes={policy.holdMinutes}
    />
  );
}
