import type { Metadata } from "next";
import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { getManageAbout } from "@/lib/content-store";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { AboutManager } from "./about-manager";

export const instant = false;

export const metadata: Metadata = { title: "Tentang Kami — Lenscraft" };

export default async function AboutManagePage() {
  const user = await requireScope("manage");
  const content = await getManageAbout();
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Tentang Kami"
        description="Visi, misi, nilai, dan ajakan yang tampil di halaman Tentang Kami."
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
      <AboutManager initial={content} canEdit={canEdit} />
    </div>
  );
}
