import { INVOICE_STATUS } from "./format";

/** Query-string contract for the invoice list. Shared by the server page and
 *  the client toolbar, so it must stay free of server-only imports. */

export type InvoiceSort = "createdAt" | "jatuhTempo" | "total" | "nomor";

export type InvoiceFilters = {
  q: string;
  status: string;
  urut: InvoiceSort;
  arah: "asc" | "desc";
  page: number;
};

export const INVOICE_PAGE_SIZE = 25;
export const INVOICE_SORTS: InvoiceSort[] = ["createdAt", "jatuhTempo", "total", "nomor"];

/** Status values a URL may carry. OVERDUE is accepted because it is a real
 *  read-time state even though the stored enum never holds it. */
const FILTERABLE_STATUS: string[] = Object.keys(INVOICE_STATUS);

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? (value[0] ?? "") : (value ?? "")).trim();
}

export function parseInvoiceFilters(
  params: Record<string, string | string[] | undefined> = {},
): InvoiceFilters {
  const status = first(params.status);
  const [sort, direction] = first(params.urut).split(":");
  const page = Number.parseInt(first(params.hal), 10);

  return {
    q: first(params.q).slice(0, 80),
    status: FILTERABLE_STATUS.includes(status) ? status : "",
    urut: INVOICE_SORTS.includes(sort as InvoiceSort) ? (sort as InvoiceSort) : "createdAt",
    // A rejected sort field must not leave its direction behind.
    arah: INVOICE_SORTS.includes(sort as InvoiceSort) && direction === "asc" ? "asc" : "desc",
    page: Number.isFinite(page) && page > 0 ? Math.min(page, 10_000) : 1,
  };
}

/** Canonical query string; values that match the defaults are omitted. */
export function invoiceFilterQuery(filters: InvoiceFilters, page = filters.page): string {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  if (filters.status) params.set("status", filters.status);
  if (filters.urut !== "createdAt" || filters.arah !== "desc") {
    params.set("urut", `${filters.urut}:${filters.arah}`);
  }
  if (page > 1) params.set("hal", String(page));
  return params.toString();
}

export function hasInvoiceFilters(filters: InvoiceFilters): boolean {
  return Boolean(
    filters.q ||
      filters.status ||
      filters.urut !== "createdAt" ||
      filters.arah !== "desc",
  );
}
