import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { getManageHome } from "@/lib/content-store";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { HomeManager } from "./home-manager";

export const instant = false;

export default async function HomeManagePage() {
  const user = await requireScope("manage");
  const content = await getManageHome();
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Beranda"
        description="Hero, keunggulan, dan ajakan yang tampil di halaman utama."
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
      <HomeManager initial={content} canEdit={canEdit} />
    </div>
  );
}
