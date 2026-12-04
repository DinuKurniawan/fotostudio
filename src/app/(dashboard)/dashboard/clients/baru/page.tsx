import Link from "next/link";
import type { Metadata } from "next";
import { requireScope } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ClientForm } from "../client-form";

export const instant = false;

export const metadata: Metadata = { title: "Tambah klien — Lenscraft" };

export default async function NewClientPage() {
  await requireScope("clients");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <Link href="/dashboard/clients" className="hover:underline">
            Klien
          </Link>
        }
        title="Tambah klien"
        description="Klien tanpa booking bisa dicatat di sini; booking berikutnya akan tertaut otomatis lewat email yang sama."
        actions={
          <Link
            href="/dashboard/clients"
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <ClientForm />
    </div>
  );
}
