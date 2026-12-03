import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { JobList } from "@/components/public/job-list";
import { ArrowRight, Heart, Sparkle, Users2, Shield } from "@/components/public/icons";
import { isJobOpen } from "@/lib/jobs";
import { getPublicJobs } from "@/lib/public/queries";
import { getPublicSiteProfile } from "@/lib/content-store";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Karier — Lenscraft Photography",
  description:
    "Lowongan fotografer, editor, MUA, dan admin studio di Jakarta Selatan. Budaya kerja, benefit, dan proses seleksi.",
  alternates: { canonical: "/karier" },
  openGraph: {
    title: "Karier — Lenscraft Photography",
    description: "Lowongan fotografer, editor, MUA, dan admin studio di Jakarta Selatan.",
    url: "/karier",
    images: [siteConfig.ogImage],
  },
};

const REASONS = [
  {
    icon: Heart,
    judul: "Budaya yang tenang",
    teks: "Tidak ada lembur dadakan tanpa kompensasi. Jadwal disusun di awal minggu dan dipegang.",
  },
  {
    icon: Sparkle,
    judul: "Skill yang tumbuh",
    teks: "Anggaran pelatihan tahunan, akses peralatan studio, dan review karya rutin tiap bulan.",
  },
  {
    icon: Shield,
    judul: "Fasilitas lengkap",
    teks: "Ruang studio, lighting, properti, dan meja edit dengan monitor terkalibrasi.",
  },
  {
    icon: Users2,
    judul: "Tim kecil",
    teks: "Keputusan cepat, dan setiap orang tahu kontribusinya.",
  },
];

const STEPS = [
  { judul: "Seleksi berkas", teks: "Kami meninjau portofolio dan CV dalam 7 hari kerja." },
  { judul: "Tes atau praktik", teks: "Sesi singkat untuk melihat cara kerja, bukan sekadar hasil akhir." },
  { judul: "Wawancara", teks: "Ngobrol soal cara kerja, ekspektasi, dan jadwal." },
  { judul: "Penawaran", teks: "Penawaran tertulis dengan rincian gaji, benefit, dan tanggal mulai." },
];

export default async function CareerPage() {
  const profile = await getPublicSiteProfile();
  return (
    <>
      <SiteHeader />
      <main>
        <PageHero
          eyebrow="Karier"
          title="Bergabung bersama kami"
          description="Kami tim kecil yang tumbuh pelan. Kalau kamu suka bekerja rapi dengan tenggat jelas, dan lebih peduli hasil daripada jumlah frame, mungkin kita cocok."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Karier" }]}
        />

        <section aria-labelledby="alasan-title" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2 id="alasan-title" className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]">
              Mengapa bekerja di sini
            </h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {REASONS.map((reason) => (
                <li key={reason.judul} className="border-t border-(--pub-sand-200) pt-6">
                  <reason.icon className="size-7 text-(--pub-ink-900)" aria-hidden="true" />
                  <h3 className="mt-4 text-sm font-medium text-(--pub-text-on-light)">
                    {reason.judul}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                    {reason.teks}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="lowongan-title" className="bg-(--pub-sand-100) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2
              id="lowongan-title"
              className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Lowongan terbuka
            </h2>
            <div className="mt-8">
              <Suspense fallback={<div className="min-h-[320px]" aria-hidden="true" />}>
                <OpenJobs />
              </Suspense>
            </div>
          </div>
        </section>

        <section aria-labelledby="proses-title" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2 id="proses-title" className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]">
              Proses seleksi
            </h2>
            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, index) => (
                <li key={step.judul} className="relative border-t border-(--pub-sand-200) pt-6">
                  <span
                    aria-hidden="true"
                    className="font-display text-3xl leading-none text-(--pub-copper-500)"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 text-sm font-medium text-(--pub-text-on-light)">
                    {step.judul}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                    {step.teks}
                  </p>
                </li>
              ))}
            </ol>
            <Link
              href="/tentang-kami"
              className="mt-10 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
            >
              Kenali studio dan nilai kami
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>

        <CtaBand
          title="Belum ada posisi yang pas?"
          description={`Kirim portofolio spontan ke ${profile.email} - kami menyimpan berkas yang menarik untuk pembukaan berikutnya.`}
          ctaLabel="Hubungi kami"
        />
      </main>
      <SiteFooter />
    </>
  );
}

/** Whether a role is still open depends on today's date, so this renders at
 *  request time instead of being frozen into the static shell. */
async function OpenJobs() {
  await connection();
  const jobs = (await getPublicJobs()).filter((job) => isJobOpen(job));
  return <JobList jobs={jobs} />;
}
