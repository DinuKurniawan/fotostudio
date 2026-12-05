export type InvoiceAgingInput = {
  status: string;
  total: number;
  terbayar: number;
  jatuhTempo: Date;
};

export type InvoiceAging = {
  current: number;
  days30: number;
  days60: number;
  older: number;
  total: number;
};

/** Unpaid invoice amount, never negative. */
export function invoiceRemaining(invoice: Pick<InvoiceAgingInput, "total" | "terbayar">): number {
  return Math.max(0, invoice.total - invoice.terbayar);
}

/** An unpaid invoice whose due date has passed reads as OVERDUE everywhere —
 *  the list, the booking detail, and the filters all call this one function.
 *  A DRAFT invoice was never handed to the client, so it stays DRAFT. */
export function effectiveInvoiceStatus(
  status: string,
  jatuhTempo: Date | string,
  now = new Date(),
): string {
  if (status !== "SENT") return status;
  return new Date(jatuhTempo) < now ? "OVERDUE" : status;
}

/** Receivables by how long the due date has passed. PAID and VOID invoices are
 *  excluded, so the buckets always add up to the outstanding total. */
export function invoiceAging(invoices: InvoiceAgingInput[], now = new Date()): InvoiceAging {
  const result: InvoiceAging = { current: 0, days30: 0, days60: 0, older: 0, total: 0 };

  for (const invoice of invoices) {
    if (invoice.status === "PAID" || invoice.status === "VOID") continue;
    const remaining = invoiceRemaining(invoice);
    if (remaining === 0) continue;

    const days = Math.floor((now.getTime() - invoice.jatuhTempo.getTime()) / 86_400_000);
    if (days <= 0) result.current += remaining;
    else if (days <= 30) result.days30 += remaining;
    else if (days <= 60) result.days60 += remaining;
    else result.older += remaining;
    result.total += remaining;
  }

  return result;
}
