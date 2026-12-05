import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getGallery, listCategories, requireScope } from "@/lib/dashboard/queries";
import { CATEGORIES } from "@/lib/categories";
import { CONTENT_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { Badge, PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { GalleryEditor } from "./gallery-editor";

export const instant = false;

export const metadata: Metadata = { title: "Edit galeri — Lenscraft" };

export default async function GalleryEditorPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireScope("manage");
  const { id } = await params;
  const gallery = await getGallery(id);
  if (!gallery) notFound();

  const categories = await listCategories();
  const categoryOptions =
    categories.length > 0
      ? categories.map((category) => ({ slug: category.slug, name: category.nama }))
      : CATEGORIES.map((category) => ({ slug: category.slug, name: category.name }));
  const status = CONTENT_STATUS[gallery.status];
  const category = categoryMeta(gallery.kategori);
  const categoryLabel =
    categories.find((item) => item.slug === gallery.kategori)?.nama ?? category.label;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={gallery.judul}
        description={`${categoryLabel} · ${gallery.photos.length} foto`}
        breadcrumb={
          <Link href="/dashboard/manage/portofolio" className="hover:text-(--dash-ink) hover:underline hover:underline-offset-4">
            Portofolio
          </Link>
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/manage/portofolio"
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              <IconChevronLeft size={16} />
              Kembali
            </Link>
            <Badge tone={status.tone}>{status.label}</Badge>
            <Link
              href={`/portofolio/${gallery.kategori}`}
              className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              Lihat kategori
            </Link>
          </div>
        }
      />
      <GalleryEditor
        categories={categoryOptions}
        gallery={{
          id: gallery.id,
          judul: gallery.judul,
          slug: gallery.slug,
          kategori: gallery.kategori,
          deskripsi: gallery.deskripsi,
          sampul: gallery.sampul,
          status: gallery.status,
        }}
        photos={gallery.photos.map((photo) => ({
          id: photo.id,
          src: photo.src,
          alt: photo.alt,
          caption: photo.caption,
          width: photo.width,
          height: photo.height,
          urutan: photo.urutan,
        }))}
        canEdit={user.role === "OWNER" || user.role === "EDITOR"}
      />
    </div>
  );
}
