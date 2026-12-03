import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import {
  IconArrowRight,
  IconBriefcase,
  IconFile,
  IconGrid,
  IconHelp,
  IconImage,
  IconInfo,
  IconList,
  IconMail,
  IconPhotoStudio,
  IconStar,
} from "@/components/dashboard/icons";

export const instant = false;

const SECTIONS = [
  { href: "/dashboard/manage/beranda", label: "Beranda", description: "Hero, keunggulan, dan ajakan di halaman utama.", icon: IconGrid },
  { href: "/dashboard/manage/tentang", label: "Tentang Kami", description: "Visi, misi, nilai, dan blok lokasi studio.", icon: IconInfo },
  { href: "/dashboard/manage/kontak", label: "Kontak & Identitas", description: "Alamat, WhatsApp, email, jam buka, peta, dan sosial.", icon: IconMail },
  { href: "/dashboard/manage/portofolio", label: "Portofolio", description: "Kategori, galeri, dan foto yang tampil di situs publik.", icon: IconImage },
  { href: "/dashboard/manage/layanan", label: "Layanan & Paket", description: "Harga, durasi, fasilitas, dan add-on per kategori.", icon: IconList },
  { href: "/dashboard/manage/studio", label: "Studio & Fasilitas", description: "Ruang, kapasitas, dan jam operasional.", icon: IconPhotoStudio },
  { href: "/dashboard/manage/testimoni", label: "Testimoni & Klien Brand", description: "Moderasi ulasan dan logo brand.", icon: IconStar },
  { href: "/dashboard/manage/blog", label: "Blog", description: "Tulis, jadwalkan, dan terbitkan artikel.", icon: IconFile },
  { href: "/dashboard/manage/faq", label: "FAQ & Dokumen Hukum", description: "Pertanyaan umum, syarat, dan kebijakan privasi.", icon: IconHelp },
  { href: "/dashboard/manage/karier", label: "Karier", description: "Lowongan dan pelamar kerja.", icon: IconBriefcase },
];

export default async function ManagePage() {
  await requireScope("manage");
  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Manage" description="Konten dan konfigurasi yang tampil di situs publik." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.href}
              href={section.href}
              className="group flex flex-col rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6 shadow-(--dash-shadow-sm) transition-colors hover:bg-(--dash-surface-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dash-ink)"
            >
              <span className="flex items-start justify-between gap-3">
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) group-hover:bg-(--dash-surface)">
                  <Icon />
                </span>
                <IconArrowRight size={18} className="mt-1 text-(--dash-text-tertiary) transition-transform group-hover:translate-x-0.5 group-hover:text-(--dash-ink)" />
              </span>
              <h2 className="mt-4 text-[17px] font-semibold text-(--dash-ink)">{section.label}</h2>
              <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">{section.description}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
