import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { canAccess, getMetrics } from "@/lib/dashboard/queries";
import { rp, compactRp, formatDate, greeting, BOOKING_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { getPaymentSettings } from "@/lib/settings-store";
import { Badge, Card, EmptyState, PageHeader, ProgressBar, StatCard, TrendBadge } from "@/components/dashboard/ui";
import { BarChart } from "@/components/dashboard/charts";
import { RefreshButton } from "@/components/dashboard/refresh-button";
import { IconCalendar, IconClock, IconDownload, IconMoney, IconPlus, IconTrend, IconUsers } from "@/components/dashboard/icons";

export const instant = false;

export default function OverviewPage() {
  return (
    <div className="flex flex-col gap-5">
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewBody />
      </Suspense>
    </div>
  );
}

async function OverviewBody() {
  const user = await requireUser();
  const [metrics, settings] = await Promise.all([getMetrics(), getPaymentSettings()]);
  const target = settings.revenueTarget;
  const updatedAt = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(new Date());
  /** OVW-01: only the Owner sees revenue figures. */
  const money = user.role === "OWNER";
  const canBookings = canAccess(user.role, "bookings");
  const canPayments = canAccess(user.role, "payments");
  const canCalendar = canAccess(user.role, "calendar");
  const canInbox = canAccess(user.role, "inbox");
  const canReports = canAccess(user.role, "reports");
  const hasLeftColumn = money || canCalendar || (canInbox && canBookings && canPayments);

  return (
    <>
      <PageHeader
        title={`${greeting()}, ${user.name.split(" ")[0]}`}
        description={`Pantau ${money ? "jadwal, booking, dan pendapatan" : "jadwal dan booking"} hari ini. ${metrics.todaySessions} sesi terjadwal hari ini.`}
        actions={
          <>
            <RefreshButton updatedAt={updatedAt} />
            {canBookings || canPayments ? (
              <>
                {canBookings ? (
                  <Link
                    href="/dashboard/bookings/baru"
                    className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                  >
                    <IconPlus size={16} />
                    Buat Booking
                  </Link>
                ) : null}
                {canPayments ? (
                  <Link
                    href="/dashboard/payments#buat-invoice"
                    className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
                  >
                    Buat Invoice
                  </Link>
                ) : null}
              </>
            ) : null}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        {/* Left column: revenue + target + todos */}
        {hasLeftColumn ? (
        <div className="flex flex-col gap-5 xl:col-span-4">
          {money ? (
            <Card className="bg-(--dash-surface-muted)">
              <p className="text-[14px] font-medium text-(--dash-text-secondary)">Pendapatan bulan ini</p>
              <p className="tabular mt-2 text-[32px] font-semibold leading-10 tracking-[-0.02em] text-(--dash-ink)">
                {rp(metrics.revenue)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <TrendBadge value={metrics.revenueTrend} />
                <span className="text-[12px] text-(--dash-text-secondary)">Bulan ini</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <Link href="/dashboard/bookings/baru" className="inline-flex h-10 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) text-[13px] font-medium text-(--dash-surface)">
                  Booking
                </Link>
                <Link href="/dashboard/payments" className="inline-flex h-10 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-surface) text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)">
                  Invoice
                </Link>
              </div>
            </Card>
          ) : (
            <Card className="bg-(--dash-surface-muted)">
              <p className="text-[14px] font-medium text-(--dash-text-secondary)">Sesi hari ini</p>
              <p className="tabular mt-2 text-[32px] font-semibold leading-10 tracking-[-0.02em] text-(--dash-ink)">
                {metrics.todaySessions}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {canBookings ? (
                  <Link href="/dashboard/bookings/baru" className="inline-flex h-10 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)">
                    Booking
                  </Link>
                ) : null}
                {canCalendar ? (
                  <Link href="/dashboard/calendar" className="inline-flex h-10 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)">
                    Kalender
                  </Link>
                ) : null}
              </div>
            </Card>
          )}

          {canCalendar ? (
          <Card
            title="Sesi mendatang"
            subtitle={
              metrics.upcomingCount > metrics.upcoming.length
                ? `${metrics.upcoming.length} dari ${metrics.upcomingCount} jadwal terdekat`
                : `${metrics.upcomingCount} jadwal terdekat`
            }
            action={
              canCalendar ? (
                <Link href="/dashboard/calendar" className="text-[13px] font-medium text-(--dash-brand-700) hover:underline">
                  Kalender →
                </Link>
              ) : undefined
            }
          >
            {metrics.upcoming.length === 0 ? (
              <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-6 text-center text-[13px] text-(--dash-text-secondary)">
                Belum ada sesi mendatang.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {metrics.upcoming.map((booking) => {
                  const cat = categoryMeta(booking.kategori);
                  return (
                    <li key={booking.id}>
                      <Link href={`/dashboard/bookings/${booking.kode}`} className="flex items-center gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 hover:bg-(--dash-surface-sunken)">
                        <span aria-hidden="true" className="grid size-9 place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: cat.color }}>
                          {cat.initial}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-medium text-(--dash-ink)">{booking.nama}</span>
                          <span className="block truncate text-[12px] text-(--dash-text-secondary)">
                            {formatDate(booking.tanggal)} · {booking.waktu} · {booking.ruang}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
          ) : null}

          {money && target > 0 ? (
            <Card title="Target bulanan" subtitle="Pendapatan terkumpul dibanding target">
              <ProgressBar value={metrics.revenue} max={target} label="Target pendapatan bulanan" hint="dari target" />
            </Card>
          ) : null}

          {canInbox && canBookings && canPayments ? (
            <Card title="Pengingat">
              {metrics.todos.length === 0 ? (
                <p className="rounded-(--dash-radius-inner) bg-(--dash-success-bg) px-4 py-4 text-[13px] text-(--dash-success-text)">
                  Tidak ada tugas tertunda. Semua bersih.
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {metrics.todos.map((todo) => (
                    <li key={todo.id}>
                      <Link href={todo.href} className="flex items-center justify-between gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 hover:bg-(--dash-surface-sunken)">
                        <span className="text-[13px] text-(--dash-ink)">{todo.label}</span>
                        <span className="tabular rounded-(--dash-radius-pill) bg-(--dash-warning-bg) px-2 text-[12px] font-medium text-(--dash-warning-text)">{todo.count}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ) : null}
        </div>
        ) : null}

        {/* Middle: stat grid */}
        <div className={`order-first flex flex-col gap-3 xl:order-none ${hasLeftColumn ? "xl:col-span-4" : "xl:col-span-12"}`}>
          <div className="grid gap-3 sm:grid-cols-2">
            <StatCard label="Total Booking" value={String(metrics.totalBooking)} trend={metrics.totalBookingTrend} href={canBookings ? "/dashboard/bookings" : undefined} highlight icon={<IconCalendar />} />
            {money ? (
              <StatCard label="Pendapatan" value={compactRp(metrics.revenue)} trend={metrics.revenueTrend} href={canReports ? "/dashboard/reports" : undefined} icon={<IconMoney />} />
            ) : (
              <StatCard label="Sesi hari ini" value={String(metrics.todaySessions)} href={canCalendar ? "/dashboard/calendar" : undefined} icon={<IconClock />} />
            )}
            <StatCard label="Inquiry Baru" value={String(metrics.newInquiry)} trend={metrics.newInquiryTrend} href={canInbox ? "/dashboard/inbox" : undefined} icon={<IconUsers />} />
            <StatCard label="Tingkat Konversi" value={`${metrics.conversion}%`} href={canReports ? "/dashboard/reports" : undefined} icon={<IconTrend />} />
          </div>
          {money ? (
            <Card title="Piutang" subtitle="Nilai booking aktif yang belum lunas">
              <p className="tabular text-[28px] font-semibold leading-9 tracking-[-0.02em] text-(--dash-ink)">{rp(metrics.outstanding)}</p>
              <p className="mt-1 flex items-center gap-2 text-[12px] text-(--dash-text-secondary)">
                <IconClock size={14} /> Perlu ditagih pada sesi berikutnya
              </p>
            </Card>
          ) : null}
        </div>

        {/* Right: chart — Owner only (OVW-01) */}
        {money ? (
          <div className="xl:col-span-4">
            <Card
              title="Pendapatan 12 bulan terakhir"
              subtitle="Dari pembayaran yang tercatat"
              action={
                <a
                  href="/api/dashboard/overview-export"
                  className="inline-flex h-9 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[12px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                >
                  <IconDownload size={14} />
                  Ekspor CSV
                </a>
              }
            >
              <div className="rounded-[20px] bg-(--dash-surface-muted) p-4">
                <BarChart data={metrics.series} />
              </div>
            </Card>
          </div>
        ) : null}
      </div>

      {canCalendar ? (
        <Card
          title="Jadwal hari ini"
          subtitle={`${metrics.todaySessions} sesi aktif · waktu WIB`}
          action={
            <Link href="/dashboard/calendar" className="text-[13px] font-medium text-(--dash-brand-700) hover:underline">
              Kalender →
            </Link>
          }
        >
          {metrics.today.length === 0 ? (
            <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
              Tidak ada sesi hari ini.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-(--dash-border)">
                {metrics.today.map((booking) => {
                  const status = BOOKING_STATUS[booking.status];
                  return (
                    <li key={booking.id}>
                      <Link
                        href={`/dashboard/bookings/${booking.kode}`}
                        className="flex flex-wrap items-center gap-3 py-3 hover:bg-(--dash-surface-muted)"
                      >
                        <span className="tabular w-14 shrink-0 text-[14px] font-semibold text-(--dash-ink)">{booking.waktu}</span>
                        <span className="min-w-0 flex-1 truncate text-[14px] text-(--dash-ink)">{booking.nama}</span>
                        <span className="min-w-0 flex-1 truncate text-[13px] text-(--dash-text-secondary)">{booking.paketNama}</span>
                        <span className="text-[13px] text-(--dash-text-secondary)">{booking.ruang}</span>
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {metrics.todaySessions > metrics.today.length ? (
                <p className="mt-3 text-[12px] text-(--dash-text-tertiary)">
                  Menampilkan {metrics.today.length} dari {metrics.todaySessions} sesi. Buka kalender untuk jadwal lengkap.
                </p>
              ) : null}
            </>
          )}
        </Card>
      ) : null}

      {canBookings ? (
      <Card
        title="Booking terbaru"
        subtitle="8 entri terakhir dari situs dan input manual"
        action={<Link href="/dashboard/bookings" className="text-[13px] font-medium text-(--dash-brand-700) hover:underline">Lihat semua →</Link>}
      >
        {metrics.recent.length === 0 ? (
          <EmptyState
            icon={<IconCalendar size={32} />}
            title="Belum ada booking"
            description="Booking dari situs akan muncul di sini begitu klien mengirim formulir."
            action={
              <Link href="/dashboard/bookings/baru" className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)">
                Buat booking manual
              </Link>
            }
          />
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {metrics.recent.map((booking) => {
              const status = BOOKING_STATUS[booking.status];
              return (
                <li key={booking.id}>
                  <Link href={`/dashboard/bookings/${booking.kode}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-(--dash-surface-muted)">
                    <span className="tabular w-28 shrink-0 text-[13px] text-(--dash-text-secondary)">{booking.kode}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-(--dash-ink)">{booking.paketNama}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-(--dash-text-secondary)">{booking.nama}</span>
                    <span className="tabular text-[14px] text-(--dash-ink)">{rp(booking.total)}</span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                    <span className="tabular w-24 text-right text-[12px] text-(--dash-text-tertiary)">{formatDate(booking.tanggal)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      ) : null}
    </>
  );
}

function OverviewSkeleton() {
  return (
    <div aria-hidden="true" className="animate-pulse">
      <div className="h-10 w-72 rounded bg-(--dash-surface-muted)" />
      <div className="mt-2 h-4 w-96 rounded bg-(--dash-surface-muted)" />
      <div className="mt-6 grid gap-5 xl:grid-cols-12">
        <div className="h-64 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
        <div className="h-64 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
        <div className="h-64 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
      </div>
    </div>
  );
}
