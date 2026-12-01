"use client";

import { useMemo, useState, useTransition } from "react";
import { MESSAGE_STATUS, avatarTint, initials, relativeTime } from "@/lib/dashboard/format";
import { Badge } from "@/components/dashboard/ui";
import { markMessage } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

type Message = {
  id: string;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  status: keyof typeof MESSAGE_STATUS;
  createdAt: string;
};

const TABS = ["ALL", "NEW", "REPLIED", "ARCHIVED"] as const;

export function InboxList({ messages }: { messages: Message[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("ALL");
  const [activeId, setActiveId] = useState<string | null>(messages[0]?.id ?? null);
  const [pending, start] = useTransition();

  const rows = useMemo(
    () => messages.filter((message) => tab === "ALL" || message.status === tab),
    [messages, tab],
  );
  const active = rows.find((message) => message.id === activeId) ?? rows[0];

  function update(id: string, status: "NEW" | "REPLIED" | "ARCHIVED") {
    start(async () => {
      const formData = new FormData();
      formData.set("id", id);
      formData.set("status", status);
      try {
        await markMessage(formData);
        toast("success", status === "ARCHIVED" ? "Pesan diarsipkan" : "Pesan ditandai dibalas");
      } catch {
        toast("danger", "Gagal memperbarui pesan. Coba lagi.");
      }
    });
  }

  return (
    <div className="grid gap-4 xl:grid-cols-12">
      <div className="xl:col-span-4">
        <div className="flex gap-2">
          {TABS.map((item) => {
            const label = item === "ALL" ? "Semua" : MESSAGE_STATUS[item as keyof typeof MESSAGE_STATUS].label;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setTab(item)}
                aria-pressed={tab === item}
                className={`h-8 rounded-(--dash-radius-pill) px-3 text-[12px] font-medium ${tab === item ? "bg-(--dash-ink) text-(--dash-surface)" : "bg-(--dash-surface-muted) text-(--dash-text-secondary)"}`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <ul className="mt-3 flex flex-col gap-1 overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-2">
          {rows.map((message) => {
            const status = MESSAGE_STATUS[message.status];
            const isActive = active?.id === message.id;
            return (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => setActiveId(message.id)}
                  className={`w-full rounded-(--dash-radius-inner) p-3 text-left ${isActive ? "bg-(--dash-surface-muted)" : "hover:bg-(--dash-surface-muted)"}`}
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-(--dash-ink)" style={{ background: avatarTint(message.nama) }}>
                      {initials(message.nama)}
                    </span>
                    <span className={`min-w-0 flex-1 truncate text-[13px] ${message.status === "NEW" ? "font-semibold text-(--dash-ink)" : "text-(--dash-ink)"}`}>
                      {message.nama}
                    </span>
                    <span className="text-[11px] text-(--dash-text-tertiary)">{relativeTime(message.createdAt)}</span>
                  </span>
                  <span className="mt-1 block truncate text-[13px] text-(--dash-ink)">{message.subjek}</span>
                  <span className="mt-0.5 block truncate text-[12px] text-(--dash-text-secondary)">{message.pesan}</span>
                  <span className="mt-1.5 block">
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </span>
                </button>
              </li>
            );
          })}
          {rows.length === 0 ? <li className="p-4 text-center text-[13px] text-(--dash-text-secondary)">Tidak ada pesan di tab ini.</li> : null}
        </ul>
      </div>

      <div className="xl:col-span-8">
        {active ? (
          <article className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-(--dash-border) pb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-(--dash-ink)">{active.subjek}</h2>
                <p className="mt-1 text-[13px] text-(--dash-text-secondary)">
                  {active.nama} · <a href={`mailto:${active.email}`} className="hover:underline">{active.email}</a> · {relativeTime(active.createdAt)}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" disabled={pending} onClick={() => update(active.id, "REPLIED")} className="h-9 rounded-(--dash-radius-pill) bg-(--dash-ink) px-3 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50">
                  Tandai dibalas
                </button>
                <button type="button" disabled={pending} onClick={() => update(active.id, "ARCHIVED")} className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50">
                  Arsipkan
                </button>
              </div>
            </header>
            <p className="mt-4 whitespace-pre-wrap text-[14px] leading-6 text-(--dash-ink)">{active.pesan}</p>
            <div className="mt-6 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
              <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">Balas</p>
              <a href={`mailto:${active.email}?subject=Re: ${encodeURIComponent(active.subjek)}`} className="mt-2 inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)">
                Buka di klien email
              </a>
            </div>
          </article>
        ) : (
          <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-10 text-center text-[13px] text-(--dash-text-secondary)">
            Pilih pesan untuk melihat isinya.
          </div>
        )}
      </div>
    </div>
  );
}
