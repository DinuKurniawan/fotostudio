import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { canAccess, requireScope } from "@/lib/dashboard/queries";
import { formatDate, rp } from "@/lib/dashboard/format";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconSearch } from "@/components/dashboard/icons";

export const instant = false;

export const metadata: Metadata = {
  title: "Cari — Lenscraft",
  robots: { index: false, follow: false },
};

type Search = { q?: string };

type Result = { id: string; title: string; detail: string; href: string };

export default async function SearchPage({ searchParams }: { searchParams: Promise<Search> }) {
  const user = await requireScope("overview");
  const q = ((await searchParams).q ?? "").trim().slice(0, 80);
  const active = q.length >= 2;

  const [bookings, clients, invoices, messages] = active
    ? await Promise.all([
        canAccess(user.role, "bookings")
          ? prisma.booking.findMany({
              where: {
                OR: [
                  { kode: { contains: q, mode: "insensitive" } },
                  { nama: { contains: q, mode: "insensitive" } },
                  { email: { contains: q, mode: "insensitive" } },
                  { paketNama: { contains: q, mode: "insensitive" } },
                ],
              },
              orderBy: { createdAt: "desc" },
              take: 8,
              select: { kode: true, nama: true, paketNama: true, tanggal: true, total: true, status: true },
            })
          : [],
        canAccess(user.role, "clients")
          ? prisma.client.findMany({
              where: {
                OR: [
                  { nama: { contains: q, mode: "insensitive" } },
                  { email: { contains: q, mode: "insensitive" } },
                  { whatsapp: { contains: q } },
                ],
              },
              orderBy: { updatedAt: "desc" },
              take: 8,
              select: { id: true, nama: true, email: true, whatsapp: true },
            })
          : [],
        canAccess(user.role, "payments")
          ? prisma.invoice.findMany({
              where: {
                OR: [
                  { nomor: { contains: q, mode: "insensitive" } },
                  { booking: { kode: { contains: q, mode: "insensitive" } } },
                  { booking: { nama: { contains: q, mode: "insensitive" } } },
                ],
              },
              orderBy: { createdAt: "desc" },
              take: 8,
              select: {
                id: true,
                nomor: true,
                total: true,
                terbayar: true,
                status: true,
                booking: { select: { kode: true, nama: true } },
              },
            })
          : [],
        canAccess(user.role, "inbox")
          ? prisma.message.findMany({
              where: {
                OR: [
                  { nama: { contains: q, mode: "insensitive" } },
                  { email: { contains: q, mode: "insensitive" } },
                  { subjek: { contains: q, mode: "insensitive" } },
                  { pesan: { contains: q, mode: "insensitive" } },
                ],
              },
              orderBy: { createdAt: "desc" },
              take: 8,
              select: { id: true, nama: true, subjek: true, createdAt: true, status: true },
            })
          : [],
      ])
    : [[], [], [], []];

  const groups: { title: string; href: string; items: Result[] }[] = [
    {
      title: "Booking",
      href: `/dashboard/bookings?q=${encodeURIComponent(q)}`,
      items: bookings.map((booking) => ({
        id: booking.kode,
        title: `${booking.kode} · ${booking.nama}`,
        detail: `${formatDate(booking.tanggal)} · ${booking.paketNama} · ${rp(booking.total)}`,
        href: `/dashboard/bookings/${booking.kode}`,
      })),
    },
    {
      title: "Klien",
      href: `/dashboard/clients?q=${encodeURIComponent(q)}`,
      items: clients.map((client) => ({
        id: client.id,
        title: client.nama,
        detail: `${client.email} · ${client.whatsapp}`,
        href: `/dashboard/clients/${client.id}`,
      })),
    },
    {
      title: "Invoice",
      href: "/dashboard/payments",
      items: invoices.map((invoice) => ({
        id: invoice.nomor,
        title: `${invoice.nomor} · ${invoice.booking.nama}`,
        detail: `${invoice.booking.kode} · sisa ${rp(invoice.total - invoice.terbayar)}`,
        href: `/dashboard/payments/${invoice.id}`,
      })),
    },
    {
      title: "Pesan",
      href: "/dashboard/inbox",
      items: messages.map((message) => ({
        id: message.id,
        title: message.subjek,
        detail: `${message.nama} · ${formatDate(message.createdAt)}`,
        href: `/dashboard/inbox?pesan=${message.id}`,
      })),
    },
  ].filter((group) => group.items.length > 0);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Cari"
        description="Cari booking, klien, invoice, atau pesan dari satu tempat. Minimal 2 karakter."
      />

      <form action="/dashboard/search" role="search" className="flex flex-wrap items-center gap-2">
        <label htmlFor="dashboard-search" className="sr-only">Kata kunci</label>
        <div className="relative min-w-0 flex-1">
          <IconSearch size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-(--dash-text-tertiary)" />
          <input
            id="dashboard-search"
            name="q"
            type="search"
            defaultValue={q}
            maxLength={80}
            autoComplete="off"
            placeholder="Kode booking, nama klien, nomor invoice…"
            className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-11 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
        >
          Cari
        </button>
      </form>

      {!active ? (
        <EmptyState
          icon={<IconSearch size={32} />}
          title="Mulai mengetik"
          description="Hasil muncul setelah kata kunci minimal 2 karakter."
        />
      ) : groups.length === 0 ? (
        <EmptyState
          icon={<IconSearch size={32} />}
          title={`Tidak ada hasil untuk “${q}”`}
          description="Coba kode booking, nama klien, nomor invoice, atau subjek pesan yang lain."
        />
      ) : (
        groups.map((group) => (
          <Card
            key={group.title}
            title={group.title}
            subtitle={`${group.items.length} hasil teratas`}
            action={
              <Link href={group.href} className="text-[13px] font-medium text-(--dash-brand-700) hover:underline">
                Buka halaman →
              </Link>
            }
          >
            <ul className="divide-y divide-(--dash-border)">
              {group.items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    className="flex flex-wrap items-center gap-3 rounded-(--dash-radius-inner) px-2 py-3 hover:bg-(--dash-surface-muted)"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] font-medium text-(--dash-ink)">{item.title}</span>
                      <span className="mt-0.5 block truncate text-[12px] text-(--dash-text-secondary)">{item.detail}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))
      )}
    </div>
  );
}
