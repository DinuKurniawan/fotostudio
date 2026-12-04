"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { MESSAGE_PRIORITY, MESSAGE_STATUS, avatarTint, formatDateTime, initials, relativeTime } from "@/lib/dashboard/format";
import { INBOX_STATUSES, inboxFilterQuery, type InboxFilters, type InboxStatus } from "@/lib/dashboard/inbox-filters";
import { Badge } from "@/components/dashboard/ui";
import { IconArchive, IconClose, IconRefresh, IconStar, IconTrash } from "@/components/dashboard/icons";
import { blockSender, deleteMessage, markMessage, markMessageRead, toggleMessageStar, unblockSender } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";
import { BulkMessageForm } from "./bulk-message-form";
import { MessageMetaForm } from "./message-meta-form";
import { ReplyComposer } from "./reply-composer";

type Reply = { id: string; actorNama: string; body: string; createdAt: string };
type Attachment = { id: string; fileName: string; contentType: string; size: number };

type Message = {
  id: string;
  nama: string;
  email: string;
  subjek: string;
  pesan: string;
  status: keyof typeof MESSAGE_STATUS;
  priority: keyof typeof MESSAGE_PRIORITY;
  starred: boolean;
  spamAt: string | null;
  internalNote: string | null;
  assignedTo: { id: string; name: string } | null;
  replies: Reply[];
  attachments: Attachment[];
  createdAt: string;
  repliedAt: string | null;
};

const TAB_LABEL: Record<InboxStatus, string> = {
  ALL: "Semua",
  NEW: MESSAGE_STATUS.NEW.label,
  READ: MESSAGE_STATUS.READ.label,
  REPLIED: MESSAGE_STATUS.REPLIED.label,
  ARCHIVED: MESSAGE_STATUS.ARCHIVED.label,
  SPAM: MESSAGE_STATUS.SPAM.label,
};

function statusMessage(status: Message["status"]): string {
  if (status === "ARCHIVED") return "Pesan diarsipkan.";
  if (status === "SPAM") return "Pesan ditandai spam.";
  if (status === "READ") return "Pesan dipindahkan ke kotak masuk.";
  if (status === "REPLIED") return "Pesan ditandai dibalas.";
  return "Pesan dipulihkan.";
}

function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function InboxList({
  messages,
  activeMessage,
  counts,
  filters,
  page,
  clientByEmail,
  assignees,
  blockedByEmail,
}: {
  messages: Message[];
  activeMessage: Message | null;
  counts: Record<InboxStatus, number>;
  filters: InboxFilters;
  page: number;
  clientByEmail: Record<string, string>;
  assignees: { id: string; name: string }[];
  blockedByEmail: Record<string, boolean>;
}) {
  const router = useRouter();
  const detailRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(activeMessage?.id ?? null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [deleteArmed, setDeleteArmed] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [, setTick] = useState(0);
  const [pending, start] = useTransition();
  const readRef = useRef(new Set<string>());

  const active =
    messages.find((message) => message.id === selectedId) ??
    (activeMessage?.id === selectedId ? activeMessage : null) ??
    messages[0] ??
    activeMessage;

  // Relative timestamps need a nudge, and a quiet refresh surfaces new mail
  // without the operator reloading the page.
  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((tick) => tick + 1);
      if (document.visibilityState === "visible") router.refresh();
    }, 60_000);
    return () => window.clearInterval(id);
  }, [router]);

  // Opening an unread message is the read receipt. The conditional server
  // update keeps a racing reply/archive from being overwritten.
  useEffect(() => {
    if (!active || active.status !== "NEW" || readRef.current.has(active.id)) return;
    readRef.current.add(active.id);
    const formData = new FormData();
    formData.set("id", active.id);
    markMessageRead(formData)
      .then((result) => {
        if (result.ok) router.refresh();
      })
      .catch(() => undefined);
  }, [active, router]);

  function select(message: Message) {
    setSelectedId(message.id);
    setDeleteArmed(false);
    const url = new URL(window.location.href);
    url.searchParams.set("pesan", message.id);
    window.history.replaceState(null, "", url);
    if (window.matchMedia("(max-width: 1279px)").matches) {
      window.requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
  }

  function run(action: () => Promise<{ ok?: unknown; error?: string }>, success: string, after?: () => void) {
    start(async () => {
      try {
        const result = await action();
        if (result.error) {
          toast("danger", result.error);
          return;
        }
        toast("success", success);
        setAnnouncement(success);
        after?.();
        router.refresh();
      } catch {
        toast("danger", "Gagal memperbarui pesan. Coba lagi.");
      } finally {
        setPendingId(null);
      }
    });
  }

  function update(id: string, status: Message["status"]) {
    setPendingId(id);
    const formData = new FormData();
    formData.set("id", id);
    formData.set("status", status);
    run(() => markMessage(formData), statusMessage(status), () => setDeleteArmed(false));
  }

  function remove(id: string) {
    setPendingId(id);
    const formData = new FormData();
    formData.set("id", id);
    run(() => deleteMessage(formData), "Pesan dihapus.", () => {
      setDeleteArmed(false);
      const url = new URL(window.location.href);
      url.searchParams.delete("pesan");
      window.history.replaceState(null, "", url);
    });
  }

  function star(message: Message) {
    setPendingId(message.id);
    const formData = new FormData();
    formData.set("id", message.id);
    run(
      () => toggleMessageStar(formData),
      message.starred ? "Bintang dilepas." : "Pesan dibintangi.",
    );
  }

  function block(message: Message) {
    setPendingId(message.id);
    const formData = new FormData();
    formData.set("id", message.id);
    formData.set("email", message.email);
    run(() => blockSender(formData), "Pengirim diblokir.", () => setDeleteArmed(false));
  }

  function unblock(email: string) {
    const formData = new FormData();
    formData.set("email", email);
    run(() => unblockSender(formData), "Blokir pengirim dibuka.");
  }

  const busy = pending || pendingId !== null;
  const clientId = active ? clientByEmail[active.email.toLowerCase()] : undefined;
  const blocked = active ? blockedByEmail[active.email.toLowerCase()] : false;

  return (
    <div className="grid gap-4 xl:grid-cols-12">
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>

      <div className="min-w-0 xl:col-span-4">
        <nav aria-label="Filter status pesan" className="flex flex-wrap gap-2">
          {INBOX_STATUSES.map((key) => {
            const current = filters.status === key;
            const query = inboxFilterQuery({ ...filters, status: key }, 1);
            return (
              <Link
                key={key}
                href={query ? `/dashboard/inbox?${query}` : "/dashboard/inbox"}
                aria-current={current ? "page" : undefined}
                className={`inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium ${
                  current
                    ? "bg-(--dash-ink) text-(--dash-surface)"
                    : "bg-(--dash-surface-muted) text-(--dash-text-secondary) hover:text-(--dash-ink)"
                }`}
              >
                {TAB_LABEL[key]}
                <span className={`tabular text-[11px] ${current ? "text-(--dash-surface)" : "text-(--dash-text-tertiary)"}`}>
                  {counts[key]}
                </span>
              </Link>
            );
          })}
        </nav>

        <BulkMessageForm
          key={`${filters.status}-${filters.q}-${filters.dari}-${filters.sampai}-${page}`}
        >
          <ul className="mt-3 flex flex-col gap-1 overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-2">
            {messages.map((message) => {
              const status = MESSAGE_STATUS[message.status];
              const isActive = active?.id === message.id;
              const high = message.priority === "HIGH";
              return (
                <li key={message.id} className="relative">
                  <button
                    type="button"
                    onClick={() => select(message)}
                    aria-pressed={isActive}
                    className={`w-full rounded-(--dash-radius-inner) p-3 pr-12 text-left ${
                      isActive ? "bg-(--dash-surface-muted)" : "hover:bg-(--dash-surface-muted)"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full text-[11px] font-semibold text-(--dash-ink)"
                        style={{ background: avatarTint(message.nama) }}
                      >
                        {initials(message.nama)}
                      </span>
                      <span className={`min-w-0 flex-1 truncate text-[13px] ${message.status === "NEW" ? "font-semibold text-(--dash-ink)" : "text-(--dash-ink)"}`}>
                        {message.nama}
                      </span>
                      {message.starred ? <IconStar size={13} className="shrink-0 text-(--dash-ink)" /> : null}
                      <time
                        dateTime={message.createdAt}
                        title={formatDateTime(message.createdAt)}
                        className="text-[11px] text-(--dash-text-tertiary)"
                      >
                        {relativeTime(message.createdAt)}
                      </time>
                    </span>
                    <span className="mt-1 block truncate text-[13px] text-(--dash-ink)">{message.subjek}</span>
                    <span className="mt-0.5 block truncate text-[12px] text-(--dash-text-secondary)">{message.pesan}</span>
                    <span className="mt-1.5 flex flex-wrap items-center gap-2">
                      <Badge tone={status.tone}>{status.label}</Badge>
                      {high ? <Badge tone={MESSAGE_PRIORITY.HIGH.tone}>{MESSAGE_PRIORITY.HIGH.label}</Badge> : null}
                      {message.assignedTo ? (
                        <span className="text-[11px] text-(--dash-text-tertiary)">{message.assignedTo.name}</span>
                      ) : null}
                      {message.repliedAt ? (
                        <span className="text-[11px] text-(--dash-text-tertiary)">dibalas {relativeTime(message.repliedAt)}</span>
                      ) : null}
                    </span>
                  </button>
                  <label className="absolute right-1 top-1 z-10 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-(--dash-surface-muted)">
                    <span className="sr-only">Pilih pesan dari {message.nama}</span>
                    <input type="checkbox" name="id" value={message.id} className="size-5" style={{ accentColor: "var(--dash-ink)" }} />
                  </label>
                </li>
              );
            })}
            {messages.length === 0 ? (
              <li className="p-4 text-center text-[13px] text-(--dash-text-secondary)">
                Tidak ada pesan di tab ini.
              </li>
            ) : null}
          </ul>
        </BulkMessageForm>
      </div>

      <div ref={detailRef} id="detail-pesan" className="min-w-0 scroll-mt-4 xl:col-span-8">
        {active ? (
          <article aria-labelledby="detail-subjek" className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-(--dash-border) pb-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="detail-subjek" className="text-[20px] font-semibold text-(--dash-ink)">{active.subjek}</h2>
                  {active.priority === "HIGH" ? <Badge tone={MESSAGE_PRIORITY.HIGH.tone}>{MESSAGE_PRIORITY.HIGH.label}</Badge> : null}
                  {active.starred ? <Badge tone="info">Berbintang</Badge> : null}
                </div>
                <p className="mt-1 text-[13px] text-(--dash-text-secondary)">
                  {active.nama} ·{" "}
                  <a href={`mailto:${active.email}`} className="break-all hover:underline">
                    {active.email}
                  </a>
                </p>
                <p className="mt-1 text-[12px] text-(--dash-text-tertiary)">
                  Diterima{" "}
                  <time dateTime={active.createdAt} title={formatDateTime(active.createdAt)}>
                    {formatDateTime(active.createdAt)}
                  </time>
                  {active.repliedAt ? (
                    <> · Dibalas <time dateTime={active.repliedAt}>{formatDateTime(active.repliedAt)}</time></>
                  ) : null}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={busy}
                  aria-pressed={active.starred}
                  onClick={() => star(active)}
                  className={`inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium disabled:opacity-50 ${
                    active.starred ? "bg-(--dash-ink) text-(--dash-surface)" : "bg-(--dash-surface-muted) text-(--dash-ink)"
                  }`}
                >
                  <IconStar size={16} />
                  {active.starred ? "Berbintang" : "Bintang"}
                </button>
                {active.status !== "REPLIED" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update(active.id, "REPLIED")}
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50"
                  >
                    {pendingId === active.id ? "Menyimpan…" : "Tandai dibalas"}
                  </button>
                ) : null}
                {active.status !== "ARCHIVED" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update(active.id, "ARCHIVED")}
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                  >
                    <IconArchive size={16} />
                    Arsipkan
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update(active.id, "READ")}
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                  >
                    <IconRefresh size={16} />
                    Pulihkan
                  </button>
                )}
                {active.status !== "SPAM" ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update(active.id, "SPAM")}
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                  >
                    <IconClose size={16} />
                    Spam
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => update(active.id, "READ")}
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                  >
                    <IconRefresh size={16} />
                    Bukan spam
                  </button>
                )}
                {!deleteArmed ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setDeleteArmed(true)}
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg) disabled:opacity-40"
                  >
                    <IconTrash size={16} />
                    Hapus
                  </button>
                ) : (
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-[12px] text-(--dash-text-secondary)">Tidak bisa dibatalkan.</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => remove(active.id)}
                      className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-danger-text) px-4 text-[13px] font-medium text-white disabled:opacity-50"
                    >
                      <IconTrash size={16} />
                      {pendingId === active.id ? "Menghapus…" : "Ya, hapus"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteArmed(false)}
                      className="inline-flex h-11 items-center rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
                    >
                      Batal
                    </button>
                  </span>
                )}
              </div>
            </header>

            {blocked ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface-muted) p-3">
                <p className="text-[13px] text-(--dash-text-secondary)">
                  Pengirim ini diblokir. Pesan baru dari alamat ini tidak masuk inbox.
                </p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => unblock(active.email)}
                  className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
                >
                  Buka blokir
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3">
                <p className="text-[13px] text-(--dash-text-secondary)">Spam berulang dari alamat ini?</p>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => block(active)}
                  className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-danger-text) disabled:opacity-50"
                >
                  Blokir pengirim
                </button>
              </div>
            )}

            <p className="mt-4 whitespace-pre-wrap text-[14px] leading-6 text-(--dash-ink)">{active.pesan}</p>

            {active.attachments.length > 0 ? (
              <div className="mt-4 rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
                <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
                  Lampiran
                </p>
                <ul className="mt-2 flex flex-col gap-2">
                  {active.attachments.map((attachment) => (
                    <li key={attachment.id}>
                      <a
                        href={`/api/dashboard/attachments/${attachment.id}`}
                        className="inline-flex min-h-11 flex-wrap items-center gap-x-2 rounded-(--dash-radius-inner) px-1 text-[13px] font-medium text-(--dash-ink) hover:underline"
                      >
                        <span className="break-all">{attachment.fileName}</span>
                        <span className="text-[12px] font-normal text-(--dash-text-tertiary)">
                          {formatFileSize(attachment.size)}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-6 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
              <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">Terkait</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {clientId ? (
                  <Link
                    href={`/dashboard/clients/${clientId}`}
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                  >
                    Buka klien
                  </Link>
                ) : (
                  <Link
                    href={`/dashboard/clients?q=${encodeURIComponent(active.email)}`}
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                  >
                    Cari klien dengan email ini
                  </Link>
                )}
                <Link
                  href={`/dashboard/bookings?q=${encodeURIComponent(active.email)}`}
                  className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                >
                  Lihat booking
                </Link>
              </div>
            </div>

            <MessageMetaForm
              key={`${active.id}-${active.priority}-${active.assignedTo?.id ?? ""}-${active.internalNote ?? ""}`}
              message={active}
              assignees={assignees}
            />
            <ReplyComposer message={active} />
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
