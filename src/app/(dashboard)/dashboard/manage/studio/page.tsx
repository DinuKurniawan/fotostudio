import { requireScope } from "@/lib/dashboard/queries";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconPhotoStudio } from "@/components/dashboard/icons";
import { siteConfig } from "@/lib/site-config";

export const instant = false;

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default async function StudioManagePage() {
  await requireScope("manage");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Studio & Fasilitas" description="Lokasi dan jam operasional yang tampil di situs publik." />
      <Card>
        <EmptyState
          icon={<IconPhotoStudio size={32} />}
          title="Dokumentasi ruang belum tersedia"
          description="Belum ada data ruang atau peralatan di database. Halaman publik memakai data lokasi dan jam dari konfigurasi studio."
        />
      </Card>

      <Card title="Jam operasional" subtitle={siteConfig.address.street}>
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
  );
}
