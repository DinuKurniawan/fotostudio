import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireScope, listBookings, listCategories } from "@/lib/dashboard/queries";
import { parseBookingFilters } from "@/lib/dashboard/booking-filters";
import { PageHeader } from "@/components/dashboard/ui";
import { BookingToolbar } from "./toolbar";
import { IconPlus } from "@/components/dashboard/icons";

export const instant = false;

export const metadata: Metadata = { title: "Booking — Lenscraft" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function BookingsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Booking"
        description="Semua booking, terbaru di atas. Filter tersimpan di URL sehingga bisa dibagikan."
        actions={
          <Link
            href="/dashboard/bookings/baru"
            className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
          >
            <IconPlus size={16} />
            Booking Baru
          </Link>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <ListBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ListBody({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("bookings");
  const filters = parseBookingFilters(await searchParams);
  const [result, categories] = await Promise.all([listBookings(filters), listCategories()]);

  // Dates are formatted here: a Date object can't cross into a client component
  // without a serialisation warning, and the table only ever shows the string.
  return (
    <BookingToolbar
      bookings={result.rows}
      counts={result.counts}
      filters={{ ...filters, page: result.page }}
      pageCount={result.pageCount}
      summary={result.summary}
      categories={categories.map((category) => ({ slug: category.slug, nama: category.nama }))}
    />
  );
}

function ListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="h-9 w-full max-w-xl rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
      <div className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
      <div className="h-[420px] rounded-[20px] bg-(--dash-surface-muted)" />
    </div>
  );
}
