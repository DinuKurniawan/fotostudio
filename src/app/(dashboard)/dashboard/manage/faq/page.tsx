import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { getManageFaq, getManageLegal } from "@/lib/content-store";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { FaqManager } from "./faq-manager";

export const instant = false;

export default async function FaqManagePage() {
  const user = await requireScope("manage");
  const [faq, terms, privacy] = await Promise.all([
    getManageFaq(),
    getManageLegal("syarat-ketentuan"),
    getManageLegal("kebijakan-privasi"),
  ]);
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="FAQ & Dokumen Hukum"
        description="Pertanyaan yang tampil di halaman FAQ dan Kontak, serta isi Syarat & Ketentuan dan Kebijakan Privasi."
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
      <FaqManager faq={faq} terms={terms} privacy={privacy} canEdit={canEdit} />
    </div>
  );
}
