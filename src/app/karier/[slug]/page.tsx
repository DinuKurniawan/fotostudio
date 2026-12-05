import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ApplyForm } from "@/components/public/apply-form";
import { ArrowRight } from "@/components/public/icons";
import { formatClosing, isJobOpen, type Job } from "@/lib/jobs";
import { getPublicJobs } from "@/lib/public/queries";
import { getPublicSiteProfile } from "@/lib/content-store";
import { siteConfig } from "@/lib/site-config";

type Params = { slug: string };

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const job = (await getPublicJobs()).find((item) => item.slug === slug);
  if (!job) return {};
  return {
    title: `${job.posisi} — Karier Lenscraft`,
    description: job.ringkas,
    alternates: { canonical: `/karier/${job.slug}` },
    openGraph: {
      title: `${job.posisi} — Lenscraft Photography`,
      description: job.ringkas,
      url: `/karier/${job.slug}`,
      images: [siteConfig.ogImage],
    },
  };
}

const EMPLOYMENT: Record<string, string> = {
  "Full-time": "FULL_TIME",
  "Part-time": "PART_TIME",
  Freelance: "CONTRACTOR",
};

export default async function JobPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const job = (await getPublicJobs()).find((item) => item.slug === slug);
  if (!job) notFound();

  return (
    <>
      <SiteHeader />
      <main>
        <PageHero
          eyebrow={job.tipe}
          title={job.posisi}
          description={job.ringkas}
          crumbs={[
            { label: "Beranda", href: "/" },
            { label: "Karier", href: "/karier" },
            { label: job.posisi },
          ]}
        />

        <div className="mx-auto w-full max-w-[1200px] px-6 py-14 md:px-10 md:py-20">
          <Suspense fallback={<JobFallback />}>
            <JobBody job={job} />
          </Suspense>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

/** Everything that depends on today's date lives here: whether the role is
 *  still open decides the banner, the form, and whether JobPosting is emitted.
 *  `connection()` keeps that decision at request time instead of freezing it
 *  into the prerendered page. */
async function JobBody({ job }: { job: Job }) {
  await connection();
  const profile = await getPublicSiteProfile();
  const open = isJobOpen(job);
  const employmentType = EMPLOYMENT[job.tipe];

  const jsonLd = open
    ? {
        "@context": "https://schema.org",
        "@type": "JobPosting",
        title: job.posisi,
        description: job.deskripsi || job.ringkas,
        datePosted: job.createdAt,
        validThrough: `${job.ditutup}T23:59:59+07:00`,
        ...(employmentType ? { employmentType } : {}),
        hiringOrganization: {
          "@type": "Organization",
          name: profile.name,
          sameAs: profile.url,
        },
        jobLocation: {
          "@type": "Place",
          address: {
            "@type": "PostalAddress",
            streetAddress: profile.address.street,
            addressLocality: profile.address.locality,
            postalCode: profile.address.postalCode,
            addressCountry: profile.address.country,
          },
        },
        applicantLocationRequirements: { "@type": "Country", name: "Indonesia" },
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ) : null}

      <div className="reveal-on-scroll grid gap-12 lg:grid-cols-12 lg:gap-16">
        <article className="lg:col-span-7">
          {!open ? (
            <aside
              role="note"
              className="mb-8 border-l-2 border-(--pub-error) bg-(--pub-error-bg) px-5 py-4 text-sm leading-[1.65] text-(--pub-text-on-light-muted)"
            >
              Lowongan ini ditutup pada {formatClosing(job.ditutup)}. Formulir lamaran
              dinonaktifkan, tetapi kamu tetap boleh mengirim portofolio spontan ke{" "}
              <a
                href={`mailto:${profile.email}`}
                className="text-(--pub-copper-700) underline underline-offset-4"
              >
                {profile.email}
              </a>
              .
            </aside>
          ) : null}

          <p className="text-[11px] uppercase tracking-[0.12em] text-(--pub-text-on-light-muted)">
            {job.tipe} · {job.lokasi} · Tutup {formatClosing(job.ditutup)}
          </p>

          <div className="mt-6 max-w-[65ch] whitespace-pre-line text-[16px] leading-[1.7] text-(--pub-text-on-light-muted)">
            {job.deskripsi || job.ringkas}
          </div>

          {open ? (
            <section aria-labelledby="lamar" className="mt-14 border-t border-(--pub-sand-200) pt-10">
              <h2 id="lamar" className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
                Lamar posisi ini
              </h2>
              <p className="mt-2 mb-8 max-w-[60ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Isi data di bawah. Kami menghubungi lewat email bila berkasmu cocok.
              </p>
              <ApplyForm posisi={job.posisi} jobSlug={job.slug} />
            </section>
          ) : null}
        </article>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 border border-(--pub-sand-200) bg-white p-6">
            <h2 className="font-display text-xl">Ringkasan</h2>
            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex justify-between gap-4 border-b border-(--pub-sand-200) pb-3">
                <dt className="text-(--pub-text-on-light-muted)">Tipe</dt>
                <dd className="text-(--pub-text-on-light)">{job.tipe}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-(--pub-sand-200) pb-3">
                <dt className="text-(--pub-text-on-light-muted)">Lokasi</dt>
                <dd className="text-right text-(--pub-text-on-light)">{job.lokasi}</dd>
              </div>
              <div className="flex justify-between gap-4 border-b border-(--pub-sand-200) pb-3">
                <dt className="text-(--pub-text-on-light-muted)">Batas lamaran</dt>
                <dd className="tabular-nums text-(--pub-text-on-light)">
                  {formatClosing(job.ditutup)}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-(--pub-text-on-light-muted)">Status</dt>
                <dd className={open ? "text-(--pub-success)" : "text-(--pub-error)"}>
                  {open ? "Dibuka" : "Ditutup"}
                </dd>
              </div>
            </dl>
            <Link
              href="/karier"
              className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
            >
              Semua lowongan
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

/** Shaped like the real content so the prerendered shell doesn't jump. */
function JobFallback() {
  return (
    <div className="grid gap-12 lg:grid-cols-12 lg:gap-16" aria-hidden="true">
      <div className="lg:col-span-7">
        <div className="h-4 w-56 rounded bg-(--pub-sand-100)" />
        <div className="mt-6 h-24 rounded bg-(--pub-sand-100)" />
        <div className="mt-10 h-40 rounded bg-(--pub-sand-100)" />
      </div>
      <div className="lg:col-span-5">
        <div className="h-64 rounded border border-(--pub-sand-200) bg-white" />
      </div>
    </div>
  );
}
