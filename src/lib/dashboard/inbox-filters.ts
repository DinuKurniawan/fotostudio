/** Query-string contract for the inbox. Shared with the client list UI, so it
 *  must stay free of server-only imports. */

export const INBOX_STATUSES = ["ALL", "NEW", "READ", "REPLIED", "ARCHIVED", "SPAM"] as const;
export type InboxStatus = (typeof INBOX_STATUSES)[number];

export type InboxFilters = {
  q: string;
  status: InboxStatus;
  dari: string;
  sampai: string;
  page: number;
};

export const INBOX_PAGE_SIZE = 25;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).trim();
}

function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function parseInboxFilters(
  params: Record<string, string | string[] | undefined> = {},
): InboxFilters {
  const status = first(params.status).toUpperCase();
  const page = Number.parseInt(first(params.hal), 10);
  const dari = first(params.dari);
  const sampai = first(params.sampai);
  const validDari = isDate(dari) ? dari : "";
  const validSampai = isDate(sampai) ? sampai : "";

  return {
    q: first(params.q).slice(0, 80),
    status: (INBOX_STATUSES as readonly string[]).includes(status) ? (status as InboxStatus) : "ALL",
    dari: validDari,
    sampai: validSampai && validDari && validSampai < validDari ? "" : validSampai,
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

/** Canonical query string; defaults are omitted so URLs stay short. */
export function inboxFilterQuery(
  filters: InboxFilters,
  page = filters.page,
  pesan?: string,
): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status !== "ALL") params.set("status", filters.status);
  if (filters.dari) params.set("dari", filters.dari);
  if (filters.sampai) params.set("sampai", filters.sampai);
  if (page > 1) params.set("hal", String(page));
  if (pesan) params.set("pesan", pesan);
  return params.toString();
}
