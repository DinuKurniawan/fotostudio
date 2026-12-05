import type { Metadata } from "next";
import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { getStudioData } from "@/lib/studio-store";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { siteConfig } from "@/lib/site-config";
import { StudioManager } from "./studio-manager";

export const instant = false;

export const metadata: Metadata = { title: "Studio & Fasilitas — Lenscraft" };

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default async function StudioManagePage() {
  const user = await requireScope("manage");
  const data = await getStudioData();
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Studio & Fasilitas"
        description="Ruang, tema set, properti, dan peralatan yang tampil di halaman Studio."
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
      <StudioManager data={data} canEdit={canEdit} />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card title="Lokasi studio" subtitle={siteConfig.address.street}>
          <address className="text-[14px] not-italic leading-6 text-(--dash-text-secondary)">
            {siteConfig.address.street}
            <br />
            {siteConfig.address.locality} {siteConfig.address.postalCode}
            <br />
            {siteConfig.address.countryName}
          </address>
          <p className="mt-4 text-[12px] leading-5 text-(--dash-text-tertiary)">
            Alamat dan kontak mengikuti konfigurasi situs (<code>src/lib/site-config.ts</code>), bukan
            konten database.
          </p>
        </Card>

        <Card title="Jam operasional" subtitle="Patokan kunjungan dan sesi di luar jam booking">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="text-(--dash-text-secondary)">
                <th scope="col" className="pb-2 font-medium">Hari</th>
                <th scope="col" className="pb-2 font-medium">Buka</th>
                <th scope="col" className="pb-2 font-medium">Tutup</th>
              </tr>
            </thead>
            <tbody>
              {siteConfig.hours.map((entry) => (
                <tr key={entry.day} className="border-t border-(--dash-border)">
                  <td className="py-2 text-(--dash-ink)">{DAYS[entry.day]}</td>
                  <td className="tabular py-2 text-(--dash-ink)">{entry.open}</td>
                  <td className="tabular py-2 text-(--dash-ink)">{entry.close}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
}
