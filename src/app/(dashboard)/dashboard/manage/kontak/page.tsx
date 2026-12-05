import type { Metadata } from "next";
import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { getManageSiteProfile } from "@/lib/content-store";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { SiteManager } from "./site-manager";

export const instant = false;

export const metadata: Metadata = { title: "Kontak & Identitas — Lenscraft" };

export default async function ContactManagePage() {
  const user = await requireScope("manage");
  const profile = await getManageSiteProfile();
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Kontak & Identitas"
        description="Nama studio, alamat, WhatsApp, email, jam buka, peta, dan media sosial yang tampil di situs."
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
      <SiteManager initial={profile} canEdit={canEdit} />
    </div>
  );
}
