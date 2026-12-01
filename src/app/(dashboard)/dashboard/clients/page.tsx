import Link from "next/link";
import { requireScope, listClients } from "@/lib/dashboard/queries";
import { formatDate, initials, avatarTint } from "@/lib/dashboard/format";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconUsers } from "@/components/dashboard/icons";

export const instant = false;

export default async function ClientsPage() {
  await requireScope("clients");
  const clients = await listClients();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Klien" description={`${clients.length} klien tersimpan.`} />

      {clients.length === 0 ? (
        <Card>
          <EmptyState
            icon={<IconUsers size={24} />}
            title="Belum ada klien"
            description="Klien dibuat otomatis begitu booking pertama dari situs atau input manual masuk."
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {clients.map((client) => (
            <Link
              key={client.id}
              href={`/dashboard/clients/${client.id}`}
              className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-5 shadow-(--dash-shadow-sm) transition-colors hover:bg-(--dash-surface-muted)"
            >
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="grid size-11 place-items-center rounded-full text-[14px] font-semibold text-(--dash-ink)" style={{ background: avatarTint(client.nama) }}>
                  {initials(client.nama)}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-medium text-(--dash-ink)">{client.nama}</p>
                  <p className="truncate text-[12px] text-(--dash-text-secondary)">{client.email}</p>
                </div>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <dt className="text-(--dash-text-secondary)">Booking</dt>
                  <dd className="tabular mt-0.5 font-medium text-(--dash-ink)">{client._count.bookings}</dd>
                </div>
                <div>
                  <dt className="text-(--dash-text-secondary)">WhatsApp</dt>
                  <dd className="mt-0.5 text-(--dash-ink)">{client.whatsapp}</dd>
                </div>
              </dl>
              <p className="mt-3 border-t border-(--dash-border) pt-3 text-[12px] text-(--dash-text-tertiary)">
                Terakhir aktif {formatDate(client.updatedAt)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
