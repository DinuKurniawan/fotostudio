/** Query-string contract for the client list. Shared with the server page, so
 *  it must stay free of server-only imports. */

export type ClientFilters = {
  q: string;
  page: number;
};

export const CLIENT_PAGE_SIZE = 24;

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).trim();
}

export function parseClientFilters(
  params: Record<string, string | string[] | undefined> = {},
): ClientFilters {
  const page = Number.parseInt(first(params.hal), 10);
  return {
    q: first(params.q).slice(0, 80),
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

/** Canonical query string; defaults are omitted so URLs stay short. */
export function clientFilterQuery(filters: ClientFilters, page = filters.page): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (page > 1) params.set("hal", String(page));
  return params.toString();
}
