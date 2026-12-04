import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { clientIdsByEmail, blockedEmails, getMessage, listMessageAssignees, listMessages, requireScope } from "@/lib/dashboard/queries";
import { inboxFilterQuery, parseInboxFilters } from "@/lib/dashboard/inbox-filters";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconMail, IconSearch } from "@/components/dashboard/icons";
import { InboxList } from "./inbox-list";

export const instant = false;

export const metadata: Metadata = { title: "Inbox — Lenscraft" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function one(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).trim();
}

export default async function InboxPage({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("inbox");
  const params = await searchParams;
  const filters = parseInboxFilters(params);
  const pesan = one(params.pesan);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Inbox" description="Pesan dari formulir kontak situs, termasuk lampiran. Balas lewat email dari dashboard." />

      <form
        method="get"
        action="/dashboard/inbox"
        role="search"
        aria-label="Cari pesan"
        className="flex flex-col gap-3 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-4 lg:flex-row lg:items-end"
      >
        {filters.status !== "ALL" ? <input type="hidden" name="status" value={filters.status} /> : null}
        <label className="flex flex-1 flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Cari pesan</span>
          <span className="relative flex h-11 items-center">
            <IconSearch size={18} className="pointer-events-none absolute left-4 text-(--dash-text-tertiary)" />
            <input
              name="q"
              type="search"
              defaultValue={filters.q}
              maxLength={80}
              placeholder="Nama, email, subjek, atau isi pesan…"
              className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-11 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
            />
          </span>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Dari tanggal</span>
          <input
            name="dari"
            type="date"
            defaultValue={filters.dari}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Sampai tanggal</span>
          <input
            name="sampai"
            type="date"
            defaultValue={filters.sampai}
            min={filters.dari || undefined}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
        >
          Cari
        </button>
        {filters.q || filters.dari || filters.sampai ? (
          <Link
            href="/dashboard/inbox"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-(--dash-radius-pill) px-4 text-[14px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
          >
            Reset
          </Link>
        ) : null}
      </form>

      <Suspense fallback={<div className="h-96 rounded-(--dash-radius-card) bg-(--dash-surface-muted)" aria-hidden="true" />}>
        <InboxBody filters={filters} pesan={pesan} />
      </Suspense>
    </div>
  );
}

async function InboxBody({
  filters,
  pesan,
}: {
  filters: ReturnType<typeof parseInboxFilters>;
  pesan: string;
}) {
  const [{ messages, counts, page, pages }, activeMessage] = await Promise.all([
    listMessages(filters),
    pesan ? getMessage(pesan) : Promise.resolve(null),
  ]);

  if (counts.ALL === 0 && !activeMessage) {
    return (
      <Card>
        {filters.q || filters.dari || filters.sampai || filters.status !== "ALL" ? (
          <EmptyState
            icon={<IconSearch size={24} />}
            title="Tidak ada pesan cocok"
            description="Ubah kata kunci, rentang tanggal, atau tab status untuk melihat pesan lain."
            action={
              <Link
                href="/dashboard/inbox"
                className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
              >
                Reset filter
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={<IconMail size={32} />}
            title="Belum ada pesan"
            description="Pesan dari formulir kontak akan muncul di sini."
          />
        )}
      </Card>
    );
  }

  const emails = [...new Set([...messages.map((message) => message.email), activeMessage?.email].filter((email): email is string => Boolean(email)))];
  const [clientByEmail, assignees, blockedByEmail] = await Promise.all([
    clientIdsByEmail(emails),
    listMessageAssignees(),
    blockedEmails(emails),
  ]);

  const serialize = (message: NonNullable<typeof activeMessage> | (typeof messages)[number]) => ({
    ...message,
    createdAt: message.createdAt.toISOString(),
    repliedAt: message.repliedAt ? message.repliedAt.toISOString() : null,
    spamAt: message.spamAt ? message.spamAt.toISOString() : null,
    replies: message.replies.map((reply) => ({
      ...reply,
      createdAt: reply.createdAt.toISOString(),
    })),
  });

  return (
    <>
      <InboxList
        messages={messages.map(serialize)}
        activeMessage={activeMessage ? serialize(activeMessage) : null}
        counts={counts}
        filters={filters}
        page={page}
        clientByEmail={clientByEmail}
        assignees={assignees}
        blockedByEmail={blockedByEmail}
      />

      {pages > 1 ? (
        <nav aria-label="Halaman pesan" className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13px] text-(--dash-text-secondary)">
            Halaman {page} dari {pages}
          </p>
          <div className="flex items-center gap-2">
            {page > 1 ? (
              <Link
                href={`/dashboard/inbox?${inboxFilterQuery(filters, page - 1)}`}
                className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
              >
                Sebelumnya
              </Link>
            ) : (
              <span aria-disabled="true" className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-text-tertiary)">
                Sebelumnya
              </span>
            )}
            {page < pages ? (
              <Link
                href={`/dashboard/inbox?${inboxFilterQuery(filters, page + 1)}`}
                className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
              >
                Berikutnya
              </Link>
            ) : (
              <span aria-disabled="true" className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-text-tertiary)">
                Berikutnya
              </span>
            )}
          </div>
        </nav>
      ) : null}
    </>
  );
}
