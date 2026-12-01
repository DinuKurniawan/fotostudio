import { requireScope, listUsers } from "@/lib/dashboard/queries";
import { ROLE_LABEL, formatDate, avatarTint, initials } from "@/lib/dashboard/format";
import { Badge, Card, PageHeader } from "@/components/dashboard/ui";
import { UserToggle } from "./user-toggle";

export const instant = false;

export default async function SettingsPage() {
  const current = await requireScope("settings");
  const users = await listUsers();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Pengaturan" description="Pengguna, peran, dan akses dashboard." />

      <Card title="Pengguna & Peran" subtitle={`${users.length} akun`}>
        <ul className="flex flex-col gap-2 md:hidden">
          {users.map((user) => (
            <li key={user.id} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold" style={{ background: avatarTint(user.name) }}>
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium text-(--dash-ink)">{user.name}</p>
                    <p className="truncate text-[12px] text-(--dash-text-secondary)">{user.email}</p>
                  </div>
                </div>
                <Badge tone={user.isActive ? "success" : "neutral"}>{user.isActive ? "Aktif" : "Nonaktif"}</Badge>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                <div>
                  <dt className="text-(--dash-text-tertiary)">Peran</dt>
                  <dd className="mt-0.5 text-(--dash-ink)">{ROLE_LABEL[user.role]}</dd>
                </div>
                <div>
                  <dt className="text-(--dash-text-tertiary)">Login terakhir</dt>
                  <dd className="tabular mt-0.5 text-(--dash-ink)">{user.lastLoginAt ? formatDate(user.lastLoginAt) : "—"}</dd>
                </div>
              </dl>
              <div className="mt-3 border-t border-(--dash-border) pt-3">
                {user.id === current.id ? (
                  <span className="text-[12px] text-(--dash-text-tertiary)">Akun kamu</span>
                ) : (
                  <UserToggle id={user.id} active={user.isActive} />
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-x-auto rounded-[20px] border border-(--dash-border) md:block">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="bg-(--dash-surface-muted) text-[13px] font-medium text-(--dash-text-secondary)">
                <th scope="col" className="h-11 px-4">Nama</th>
                <th scope="col" className="h-11 px-4">Email</th>
                <th scope="col" className="h-11 px-4">Peran</th>
                <th scope="col" className="h-11 px-4">Login terakhir</th>
                <th scope="col" className="h-11 px-4">Status</th>
                <th scope="col" className="h-11 px-4"><span className="sr-only">Aksi</span></th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t border-(--dash-border) text-[14px] text-(--dash-ink)">
                  <td className="h-[60px] px-4">
                    <span className="inline-flex items-center gap-2">
                      <span aria-hidden="true" className="grid size-8 place-items-center rounded-full text-[11px] font-semibold" style={{ background: avatarTint(user.name) }}>
                        {initials(user.name)}
                      </span>
                      {user.name}
                    </span>
                  </td>
                  <td className="h-[60px] px-4 text-(--dash-text-secondary)">{user.email}</td>
                  <td className="h-[60px] px-4">{ROLE_LABEL[user.role]}</td>
                  <td className="tabular h-[60px] px-4 text-(--dash-text-secondary)">
                    {user.lastLoginAt ? formatDate(user.lastLoginAt) : "—"}
                  </td>
                  <td className="h-[60px] px-4">
                    <Badge tone={user.isActive ? "success" : "neutral"}>{user.isActive ? "Aktif" : "Nonaktif"}</Badge>
                  </td>
                  <td className="h-[60px] px-4 text-right">
                    {user.id === current.id ? (
                      <span className="text-[12px] text-(--dash-text-tertiary)">Akun kamu</span>
                    ) : (
                      <UserToggle id={user.id} active={user.isActive} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Keamanan" subtitle="Kebijakan sesi dan login">
        <ul className="flex flex-col gap-2 text-[13px] text-(--dash-text-secondary)">
          <li>Sesi berlaku 7 hari, disimpan sebagai JWT HS256 di cookie httpOnly.</li>
          <li>Setelah 3 percobaan gagal, login meminta verifikasi aritmetika.</li>
          <li>Akun terkunci 15 menit setelah 5 percobaan gagal.</li>
        </ul>
      </Card>
    </div>
  );
}
