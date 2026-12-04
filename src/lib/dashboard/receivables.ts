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
