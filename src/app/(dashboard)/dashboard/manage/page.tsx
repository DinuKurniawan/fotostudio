import type { Metadata } from "next";
import Link from "next/link";
import { getManageOverview, requireScope, type ManageOverview } from "@/lib/dashboard/queries";
import { relativeTime } from "@/lib/dashboard/format";
import { PageHeader } from "@/components/dashboard/ui";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { ManageSections, type ManageSectionCard } from "./manage-sections";

export const instant = false;

export const metadata: Metadata = {
  title: "Manage — Lenscraft",
};

function savedLabel(value: Date | null): string | null {
  return value ? `Terakhir diubah ${relativeTime(value)}` : null;
}

function latest(values: Array<Date | null>): Date | null {
  return values.reduce<Date | null>((acc, value) => (value && (!acc || value > acc) ? value : acc), null);
}

function buildSections(overview: ManageOverview, role: string): ManageSectionCard[] {
  const galleries = overview.galleries;
  const posts = overview.posts;
  const testimonials = overview.testimonials;
  const jobs = overview.jobs;
  const applicants = overview.applicants;
  const packages = overview.packages;
  const faqUpdated = latest([overview.settings.faq, overview.settings.terms, overview.settings.privacy]);

  const accessFor = (href: string): ManageSectionCard["access"] => {
    if (role === "OWNER") return undefined;
    if (href === "/dashboard/manage/karier") return "partial";
    return role === "EDITOR" ? undefined : "read";
  };

  const sections: Array<Omit<ManageSectionCard, "access">> = [
    {
      href: "/dashboard/manage/beranda",
      publicHref: "/",
      label: "Beranda",
      description: "Hero, keunggulan, dan ajakan di halaman utama.",
      icon: "grid",
      detail: overview.settings.home ? "Konten kustom aktif." : "Masih memakai konten bawaan situs.",
      updatedLabel: savedLabel(overview.settings.home),
    },
    {
      href: "/dashboard/manage/tentang",
      publicHref: "/tentang-kami",
      label: "Tentang Kami",
      description: "Visi, misi, nilai, dan blok lokasi studio.",
      icon: "info",
      detail: overview.settings.about ? "Konten kustom aktif." : "Masih memakai konten bawaan situs.",
      updatedLabel: savedLabel(overview.settings.about),
    },
    {
      href: "/dashboard/manage/kontak",
      publicHref: "/kontak",
      label: "Kontak & Identitas",
      description: "Alamat, WhatsApp, email, jam buka, peta, dan sosial.",
      icon: "mail",
      detail: overview.settings.site ? "Identitas kustom aktif." : "Masih memakai identitas bawaan.",
      updatedLabel: savedLabel(overview.settings.site),
    },
    {
      href: "/dashboard/manage/portofolio",
      publicHref: "/portofolio",
      label: "Portofolio",
      description: "Kategori, galeri, dan foto yang tampil di situs publik.",
      icon: "image",
      detail:
        galleries.total === 0
          ? "Belum ada galeri."
          : `${galleries.published} terbit · ${galleries.draft} draf · ${galleries.total} total.`,
      badge: galleries.draft > 0 ? { label: `${galleries.draft} draf`, tone: "warning" } : undefined,
      updatedLabel: savedLabel(galleries.latest),
    },
    {
      href: "/dashboard/manage/layanan",
      publicHref: "/layanan",
      label: "Layanan & Paket",
      description: "Harga, durasi, fasilitas, dan add-on per kategori.",
      icon: "list",
      detail:
        packages.total === 0
          ? "Belum ada paket."
          : `${packages.total} paket · ${packages.visible} tampil di situs.`,
      updatedLabel: savedLabel(packages.latest),
    },
    {
      href: "/dashboard/manage/studio",
      publicHref: "/studio",
      label: "Studio & Fasilitas",
      description: "Ruang, kapasitas, tema set, properti, dan peralatan.",
      icon: "studio",
      detail: overview.studio.total === 0 ? "Belum ada ruang atau fasilitas." : `${overview.studio.total} item terdaftar.`,
      updatedLabel: savedLabel(overview.studio.latest),
    },
    {
      href: "/dashboard/manage/testimoni",
      publicHref: "/testimoni",
      label: "Testimoni & Klien Brand",
      description: "Moderasi ulasan dan logo brand.",
      icon: "star",
      detail:
        testimonials.pending > 0
          ? `${testimonials.pending} dari ${testimonials.total} ulasan menunggu moderasi.`
          : testimonials.total > 0
            ? `${testimonials.total} ulasan, semua sudah dimoderasi.`
            : "Belum ada ulasan.",
      badge: testimonials.pending > 0 ? { label: `${testimonials.pending} menunggu`, tone: "warning" } : undefined,
      updatedLabel: savedLabel(testimonials.latest),
    },
    {
      href: "/dashboard/manage/blog",
      publicHref: "/blog",
      label: "Blog",
      description: "Tulis, jadwalkan, dan terbitkan artikel.",
      icon: "file",
      detail:
        posts.total === 0
          ? "Belum ada artikel."
          : `${posts.published} terbit · ${posts.draft} draf · ${posts.scheduled} terjadwal.`,
      badge:
        posts.draft > 0
          ? { label: `${posts.draft} draf`, tone: "warning" }
          : posts.scheduled > 0
            ? { label: `${posts.scheduled} terjadwal`, tone: "info" }
            : undefined,
      updatedLabel: savedLabel(posts.latest),
    },
    {
      href: "/dashboard/manage/faq",
      publicHref: "/faq",
      label: "FAQ & Dokumen Hukum",
      description: "Pertanyaan umum, syarat, dan kebijakan privasi.",
      icon: "help",
      detail: "FAQ, syarat & ketentuan, dan kebijakan privasi dalam satu tempat.",
      updatedLabel: savedLabel(faqUpdated),
    },
    {
      href: "/dashboard/manage/karier",
      publicHref: "/karier",
      label: "Karier",
      description: "Lowongan dan pelamar kerja.",
      icon: "briefcase",
      detail:
        jobs.total === 0 && applicants.total === 0
          ? "Belum ada lowongan atau pelamar."
          : `${jobs.open} lowongan terbuka · ${applicants.total} pelamar · ${applicants.screening} seleksi berkas.`,
      badge: applicants.total > 0 ? { label: `${applicants.total} pelamar`, tone: "info" } : undefined,
      updatedLabel: savedLabel(latest([jobs.latest, applicants.latest])),
    },
  ];

  return sections.map((section) => ({ ...section, access: accessFor(section.href) }));
}

const actionClass =
  "inline-flex min-h-11 items-center justify-center rounded-(--dash-radius-pill) px-4 text-[14px] font-medium";

export default async function ManagePage() {
  const user = await requireScope("manage");
  const overview = await getManageOverview();
  const sections = buildSections(overview, user.role);
  const canEditContent = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Manage"
        description="Konten dan konfigurasi yang tampil di situs publik."
        breadcrumb={
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/dashboard" className="hover:text-(--dash-ink)">
                  Dashboard
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-(--dash-ink)">
                Manage
              </li>
            </ol>
          </nav>
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              rel="noreferrer"
              className={`${actionClass} border border-(--dash-border) text-(--dash-ink)`}
            >
              Lihat situs
            </Link>
            {canEditContent ? (
              <>
                <Link
                  href="/dashboard/manage/blog?baru=1"
                  className={`${actionClass} bg-(--dash-ink) text-(--dash-surface)`}
                >
                  Tulis artikel
                </Link>
                <Link
                  href="/dashboard/manage/portofolio?tab=galeri&baru=1"
                  className={`${actionClass} bg-(--dash-surface-muted) text-(--dash-ink)`}
                >
                  Tambah galeri
                </Link>
                <Link
                  href="/dashboard/manage/testimoni?status=PENDING"
                  className={`${actionClass} bg-(--dash-surface-muted) text-(--dash-ink)`}
                >
                  Moderasi
                </Link>
              </>
            ) : (
              <Link
                href="/dashboard/manage/karier"
                className={`${actionClass} bg-(--dash-ink) text-(--dash-surface)`}
              >
                Lihat pelamar
              </Link>
            )}
          </div>
        }
      />
      <ManageTabs />
      <ManageSections sections={sections} />
    </div>
  );
}
