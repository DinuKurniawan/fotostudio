import { getSessionUser } from "@/lib/auth/session";
import { canAccess, listBookingsForExport } from "@/lib/dashboard/queries";
import { parseBookingFilters } from "@/lib/dashboard/booking-filters";
import {
  BOOKING_STATUS,
  INVOICE_STATUS,
  PAYMENT_STATUS,
  formatDate,
  jakartaToday,
} from "@/lib/dashboard/format";

/** CSV of every booking matching the current filters, not just the visible page. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (!canAccess(user.role, "bookings")) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams) as Record<string, string>;
  const rows = await listBookingsForExport(parseBookingFilters(params));

  const cell = (value: string | number | null | undefined): string => {
    const text = value === null || value === undefined ? "" : String(value);
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };

  const header = [
    "Kode",
    "Tanggal sesi",
    "Waktu",
    "Ruang",
    "Nama",
    "Email",
    "WhatsApp",
    "Paket",
    "Kategori",
    "Total",
    "Status booking",
    "Status pembayaran",
    "Invoice",
    "Status invoice",
    "Jatuh tempo",
    "Dibuat",
  ];

  const lines = rows.map((row) =>
    [
      row.kode,
      row.tanggal,
      row.waktu,
      row.ruang,
      row.nama,
      row.email,
      row.whatsapp,
      row.paketNama,
      row.kategori,
      row.total,
      BOOKING_STATUS[row.status as keyof typeof BOOKING_STATUS]?.label ?? row.status,
      PAYMENT_STATUS[row.paymentStatus as keyof typeof PAYMENT_STATUS]?.label ?? row.paymentStatus,
      row.invoice?.nomor ?? "",
      row.invoice
        ? INVOICE_STATUS[row.invoice.status as keyof typeof INVOICE_STATUS]?.label ?? row.invoice.status
        : "",
      row.invoice ? formatDate(row.invoice.jatuhTempo) : "",
      formatDate(row.createdAt),
    ]
      .map(cell)
      .join(","),
  );

  const csv = [header.join(","), ...lines].join("\r\n");

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lenscraft-booking-${jakartaToday()}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
