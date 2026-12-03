"use client";

import { useMemo, useState, useTransition } from "react";
import type { UserRole } from "@/generated/prisma/enums";
import { Badge, EmptyState } from "@/components/dashboard/ui";
import { IconUsers } from "@/components/dashboard/icons";
import { secondaryButton } from "@/components/dashboard/content-ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import { toggleUserActive } from "@/lib/dashboard/actions";
import { ROLE_LABEL, avatarTint, formatDate, initials } from "@/lib/dashboard/format";

export type UserRow = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt: string | null;
};

const PAGE_SIZE = 8;

export function UserManager({ users, currentId }: { users: UserRow[]; currentId: string }) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<UserRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return users;
    return users.filter((user) =>
      [user.name, user.email, ROLE_LABEL[user.role]].some((value) =>
        value.toLowerCase().includes(needle),
      ),
    );
  }, [query, users]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  function ask(user: UserRow) {
    setError(null);
    setTarget(user);
  }

  function confirm() {
    if (!target) return;
    setError(null);
    start(async () => {
      const formData = new FormData();
      formData.set("id", target.id);
      try {
        await toggleUserActive(formData);
        toast("success", target.isActive ? "Akun dinonaktifkan" : "Akun diaktifkan");
        setTarget(null);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Gagal mengubah status akun");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex min-w-[220px] flex-1 flex-col gap-1.5">
          <span className="sr-only">Cari pengguna</span>
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            placeholder="Cari nama, email, atau peran"
            className="h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <p className="text-[12px] text-(--dash-text-secondary)" aria-live="polite">
          {filtered.length} dari {users.length} akun
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<IconUsers size={32} />}
          title={users.length === 0 ? "Belum ada pengguna" : "Tidak ada hasil"}
          description={
            users.length === 0
              ? "Akun tim akan muncul di sini setelah dibuat."
              : "Ubah kata kunci pencarian atau kosongkan kolom cari."
          }
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2 md:hidden">
            {visible.map((user) => (
              <li key={user.id} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold"
                      style={{ background: avatarTint(user.name) }}
                    >
                      {initials(user.name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-(--dash-ink)">{user.name}</p>
                      <p className="truncate text-[12px] text-(--dash-text-secondary)">{user.email}</p>
                    </div>
                  </div>
                  <Badge tone={user.isActive ? "success" : "neutral"}>
                    {user.isActive ? "Aktif" : "Nonaktif"}
                  </Badge>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
                  <div>
                    <dt className="text-(--dash-text-tertiary)">Peran</dt>
                    <dd className="mt-0.5 text-(--dash-ink)">{ROLE_LABEL[user.role]}</dd>
                  </div>
                  <div>
                    <dt className="text-(--dash-text-tertiary)">Login terakhir</dt>
                    <dd className="tabular mt-0.5 text-(--dash-ink)">
                      {user.lastLoginAt ? formatDate(user.lastLoginAt) : "—"}
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 border-t border-(--dash-border) pt-3">
                  <UserAction user={user} currentId={currentId} onAsk={ask} />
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
                {visible.map((user) => (
                  <tr key={user.id} className="border-t border-(--dash-border) text-[14px] text-(--dash-ink)">
                    <td className="h-[60px] px-4">
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="grid size-8 place-items-center rounded-full text-[11px] font-semibold"
                          style={{ background: avatarTint(user.name) }}
                        >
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
                      <Badge tone={user.isActive ? "success" : "neutral"}>
                        {user.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </td>
                    <td className="h-[60px] px-4 text-right">
                      <UserAction user={user} currentId={currentId} onAsk={ask} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pageCount > 1 ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[12px] text-(--dash-text-secondary)">
                Halaman {currentPage} dari {pageCount}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={currentPage === 1}
                  className={secondaryButton}
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
                  disabled={currentPage === pageCount}
                  className={secondaryButton}
                >
                  Berikutnya
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}

      <Modal
        open={target !== null}
        onClose={() => {
          if (!pending) setTarget(null);
        }}
        title={target?.isActive ? "Nonaktifkan akun?" : "Aktifkan akun?"}
        danger={target?.isActive ?? false}
        footer={
          <>
            <button
              type="button"
              disabled={pending}
              onClick={() => setTarget(null)}
              className={secondaryButton}
            >
              Batal
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={confirm}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
            >
              {pending ? "Menyimpan..." : target?.isActive ? "Nonaktifkan" : "Aktifkan"}
            </button>
          </>
        }
      >
        <p>
          <strong className="text-(--dash-ink)">{target?.name}</strong>{" "}
          {target?.isActive
            ? "tidak akan bisa masuk ke dashboard sampai diaktifkan kembali."
            : "akan bisa masuk kembali dengan kata sandi yang tersimpan."}
        </p>
        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)"
          >
            {error}
          </p>
        ) : null}
      </Modal>
    </div>
  );
}

function UserAction({
  user,
  currentId,
  onAsk,
}: {
  user: UserRow;
  currentId: string;
  onAsk: (user: UserRow) => void;
}) {
  if (user.id === currentId) {
    return <span className="text-[12px] text-(--dash-text-tertiary)">Akun kamu</span>;
  }
  return (
    <button
      type="button"
      onClick={() => onAsk(user)}
      className="text-[12px] font-medium text-(--dash-brand-700) hover:underline"
    >
      {user.isActive ? "Nonaktifkan" : "Aktifkan"}
    </button>
  );
}
