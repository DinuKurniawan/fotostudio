import type { Prisma } from "@/generated/prisma/client";

/** Transactions here lock a booking row and then the invoice row, in that
 *  order, so concurrent callers queue instead of deadlocking. */
export const FINANCE_TX_OPTIONS = { maxWait: 5_000, timeout: 15_000 } as const;

export type FinanceSnapshot = {
  paid: number;
  remaining: number;
  paymentStatus: "UNPAID" | "DP_PAID" | "PAID" | "REFUNDED";
};

/** Recompute every derived money field from the payment ledger.
 *
 *  Invariant: `paid = SUM(payments.jumlah)`. The invoice total mirrors the
 *  booking total, and `terbayar` / `paymentStatus` / invoice status are never
 *  written anywhere else, so recording, deleting, or repricing a booking can
 *  never leave the two tables disagreeing. */
export async function recalcFinance(
  tx: Prisma.TransactionClient,
  bookingId: string,
): Promise<FinanceSnapshot> {
  const booking = await tx.booking.findUniqueOrThrow({
    where: { id: bookingId },
    select: { total: true, status: true },
  });
  const sum = await tx.payment.aggregate({
    where: { bookingId },
    _sum: { jumlah: true },
  });
  const paid = sum._sum.jumlah ?? 0;
  const paymentStatus: FinanceSnapshot["paymentStatus"] =
    booking.status === "REFUNDED"
      ? "REFUNDED"
      : paid >= booking.total
        ? "PAID"
        : paid > 0
          ? "DP_PAID"
          : "UNPAID";

  await tx.booking.update({ where: { id: bookingId }, data: { paymentStatus } });

  const invoice = await tx.invoice.findUnique({
    where: { bookingId },
    select: { status: true },
  });
  if (invoice && invoice.status !== "VOID") {
    await tx.invoice.update({
      where: { bookingId },
      data: {
        total: booking.total,
        terbayar: paid,
        status: paid >= booking.total ? "PAID" : "SENT",
      },
    });
  }

  return { paid, remaining: Math.max(0, booking.total - paid), paymentStatus };
}
