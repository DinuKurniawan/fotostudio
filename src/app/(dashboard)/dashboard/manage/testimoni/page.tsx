import type { Metadata } from "next";
import Link from "next/link";
import { requireScope, listBrands, listTestimonials } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { TestimonialManager, type BrandRow, type TestimonialRow } from "./testimonial-manager";

export const instant = false;

export const metadata: Metadata = { title: "Testimoni — Lenscraft" };

export default async function TestimonialsManagePage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const user = await requireScope("manage");
  const [testimonials, brands] = await Promise.all([listTestimonials(), listBrands()]);
  const canEdit = user.role !== "STAFF";

  const rows: TestimonialRow[] = testimonials.map((review) => ({
    id: review.id,
    nama: review.nama,
    sesi: review.sesi,
    kutipan: review.kutipan,
    rating: review.rating,
    status: review.status,
    tampilDiHome: review.tampilDiHome,
    createdAt: review.createdAt.toISOString(),
  }));

  const brandRows: BrandRow[] = brands.map((brand) => ({
    id: brand.id,
    nama: brand.nama,
    sektor: brand.sektor ?? "",
    logoUrl: brand.logoUrl,
    studiKasus: brand.studiKasus ?? "",
    hasil: brand.hasil ?? "",
  }));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Testimoni & Klien Brand"
        description="Moderasi ulasan masuk, tulis testimoni manual, dan kelola logo klien."
        actions={
          <Link
            href="/dashboard/manage"
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <ManageTabs />
      <TestimonialManager
        testimonials={rows}
        brands={brandRows}
        canEdit={canEdit}
        canModerate={canEdit}
        initialStatus={status}
      />
    </div>
  );
}
