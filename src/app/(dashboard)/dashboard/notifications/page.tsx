import type { Metadata } from "next";
import Link from "next/link";
import { listNotifications, requireScope } from "@/lib/dashboard/queries";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconBell } from "@/components/dashboard/icons";

export const instant = false;

export const metadata: Metadata = {
  title: "Notifikasi — Lenscraft",
  robots: { index: false, follow: false },
};

export default async function NotificationsPage() {
  const user = await requireScope("overview");
  const sections = await listNotifications(user.role, user.id);
  const total = sections.reduce((sum, section) => sum + section.count, 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Notifikasi"
        description="Hal yang perlu ditindaklanjuti. Item hilang dengan sendirinya setelah datanya ditangani."
      />

      {sections.length === 0 ? (
        <EmptyState
          icon={<IconBell size={32} />}
          title="Tidak ada yang menunggu"
          description="Pesan, booking, dan invoice sudah bersih untuk peranmu."
        />
      ) : (
        <>
          <p className="text-[13px] text-(--dash-text-secondary)">
            {total} item menunggu tindakan.
          </p>
          {sections.map((section) => (
            <Card
              key={section.id}
              title={section.title}
              subtitle={section.description}
              action={
                <div className="flex items-center gap-2">
                  <Badge tone="warning">{section.count}</Badge>
                  <Link
                    href={section.href}
                    className="text-[13px] font-medium text-(--dash-brand-700) hover:underline"
                  >
                    Buka →
                  </Link>
                </div>
              }
            >
              <ul className="divide-y divide-(--dash-border)">
                {section.items.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-(--dash-radius-inner) px-2 py-3 hover:bg-(--dash-surface-muted)"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[14px] font-medium text-(--dash-ink)">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block truncate text-[12px] text-(--dash-text-secondary)">
                          {item.detail}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-(--dash-text-tertiary)">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {section.count > section.items.length ? (
                <p className="mt-3 text-[12px] text-(--dash-text-tertiary)">
                  Menampilkan {section.items.length} dari {section.count}. Buka halaman untuk sisanya.
                </p>
              ) : null}
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
