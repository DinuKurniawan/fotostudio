import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireScope } from "@/lib/dashboard/queries";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ClientForm } from "../../client-form";

export const instant = false;

export const metadata: Metadata = { title: "Edit klien — Lenscraft" };

export default async function EditClientPage({ params }: PageProps<"/dashboard/clients/[id]/edit">) {
  await requireScope("clients");
  const { id } = await params;

  const client = await prisma.client.findUnique({
    where: { id },
    select: { id: true, nama: true, email: true, whatsapp: true, alamat: true, catatan: true, tags: true },
  });
  if (!client) notFound();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <Link href={`/dashboard/clients/${client.id}`} className="hover:underline">
            {client.nama}
          </Link>
        }
        title="Edit klien"
        description="Perubahan di sini tidak menimpa data kontak pada booking lama."
        actions={
          <Link
            href={`/dashboard/clients/${client.id}`}
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <ClientForm client={client} />
    </div>
  );
}
