import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { DocToc } from "@/components/public/doc-toc";
import { PrintButton } from "@/components/public/print-button";
import { Printer } from "@/components/public/icons";
import type { LegalDoc } from "@/lib/legal";

export function legalMetadata(doc: LegalDoc): Metadata {
  return {
    title: `${doc.judul} — Lenscraft Photography`,
    description: doc.ringkas,
    alternates: { canonical: `/${doc.slug}` },
  };
}

/** Shared shell for the two legal documents. */
export function LegalShell({ doc }: { doc: LegalDoc }) {
  return (
    <>
      <SiteHeader />
      <main className="bg-(--pub-sand-50)">
        <div className="border-b border-(--pub-sand-200) bg-(--pub-ink-900) pb-14 pt-28 text-white md:pb-16 md:pt-36 print:bg-white print:text-(--pub-ink-900)">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70 print:text-(--pub-ink-900)">
                <li>
                  <Link href="/" className="hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white print:text-(--pub-ink-900)">
                  {doc.judul}
                </li>
              </ol>
            </nav>
            <h1 className="mt-5 font-display text-[clamp(32px,4vw,48px)] leading-[1.1]">
              {doc.judul}
            </h1>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted) print:text-(--pub-ink-900)">
              {doc.ringkas}
            </p>
            <p className="mt-5 text-xs text-white/55 print:text-(--pub-ink-900)">Terakhir diperbarui: {doc.diperbarui}</p>
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-[1200px] gap-12 px-6 py-14 md:px-10 md:py-20">
          <aside className="hidden w-[240px] shrink-0 lg:block">
            <div className="sticky top-24 print:hidden">
              <DocToc sections={doc.sections} />
            </div>
          </aside>

          <article className="min-w-0 flex-1">
            <div className="mb-8 print:hidden lg:hidden">
              <DocToc sections={doc.sections} />
            </div>

            <div className="mb-8 print:hidden">
              <PrintButton label="Cetak halaman">
                <Printer className="size-4" aria-hidden="true" />
              </PrintButton>
            </div>

            <aside
              role="note"
              className="mb-10 border-l-2 border-(--pub-copper-500) bg-(--pub-sand-100) px-5 py-4 text-sm leading-[1.65] text-(--pub-text-on-light-muted)"
            >
              Dokumen ini adalah draf. Angka dalam tanda kurung siku, misalnya{" "}
              <code className="rounded bg-white px-1 py-0.5 text-[13px]">[30]</code>, masih perlu
              diputuskan pemilik studio, dan seluruh teks perlu ditinjau ahli hukum sebelum rilis.
            </aside>

            <div className="max-w-[70ch] text-[15px] leading-[1.75] text-(--pub-text-on-light-muted)">
              {doc.sections.map((section) => (
                <section key={section.id} id={section.id} className="scroll-mt-24 pb-10 pt-2">
                  <h2 className="font-display text-[clamp(22px,2.4vw,28px)] leading-[1.25] text-(--pub-text-on-light)">
                    {section.judul}
                  </h2>
                  {section.paragraf.map((paragraph) => (
                    <p key={paragraph} className="mt-4">
                      {paragraph}
                    </p>
                  ))}
                  {section.poin ? (
                    <ul className="mt-4 flex flex-col gap-2">
                      {section.poin.map((item) => (
                        <li key={item} className="flex gap-3">
                          <span aria-hidden="true" className="text-(--pub-copper-600)">
                            —
                          </span>
                          {item}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </section>
              ))}
            </div>
          </article>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
