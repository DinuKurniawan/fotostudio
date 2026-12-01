import Link from "next/link";
import { requireScope } from "@/lib/dashboard/queries";
import { FAQ } from "@/lib/faq";
import { Card, PageHeader } from "@/components/dashboard/ui";

export const instant = false;

export default async function FaqManagePage() {
  await requireScope("manage");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="FAQ" description="Pertanyaan yang tampil di halaman FAQ dan halaman Kontak." />
      {FAQ.map((group) => (
        <Card key={group.id} title={group.nama} subtitle={`${group.items.length} pertanyaan`}>
          <ul className="divide-y divide-(--dash-border)">
            {group.items.map((item) => (
              <li key={item.id} className="py-3">
                <p className="text-[14px] font-medium text-(--dash-ink)">{item.tanya}</p>
                <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">{item.jawab}</p>
              </li>
            ))}
          </ul>
        </Card>
      ))}
      <Card title="Dokumen hukum">
        <div className="flex flex-wrap gap-2">
          <Link href="/syarat-ketentuan" className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)">
            Syarat & Ketentuan
          </Link>
          <Link href="/kebijakan-privasi" className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)">
            Kebijakan Privasi
          </Link>
        </div>
      </Card>
    </div>
  );
}
