"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BOOKING_STATUS,
  TONE_CLASS,
  categoryMeta,
  formatDate,
  formatLongDate,
} from "@/lib/dashboard/format";
import {
  CALENDAR_STATUSES,
  calendarHref,
  shiftMonth,
  type CalendarFilters,
  type CalendarMode,
  type CalendarStatus,
} from "@/lib/dashboard/calendar-params";
import { ROOMS } from "@/lib/booking";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconDownload, IconRefresh } from "@/components/dashboard/icons";
import { EmptyState, StatusDot } from "@/components/dashboard/ui";
import { Modal, useToast } from "@/components/dashboard/overlay";
import { unblockDate } from "@/lib/dashboard/actions";
import { BlockForm } from "./block-form";

type Event = {
  kode: string;
  tanggal: string;
  waktu: string;
  selesai: string;
  nama: string;
  kategori: string;
  ruang: string;
  status: string;
};
type Block = { id: string; tanggal: string; alasan: string };

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const NARROW = "(max-width: 639px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const controlClass =
  "inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:opacity-50";
const selectClass =
  "h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

export function CalendarView({
  monthKey,
  monthLabel,
  today,
  initial,
  events,
  blocks,
}: {
  monthKey: string;
  monthLabel: string;
  today: string;
  initial: CalendarFilters;
  events: Event[];
  blocks: Block[];
}) {
  const router = useRouter();
  const { show } = useToast();
  const [room, setRoom] = useState(initial.room);
  const [status, setStatus] = useState<CalendarStatus | "">(initial.status);
  const [mode, setMode] = useState<CalendarMode | "">(initial.mode);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [removing, startRemove] = useTransition();
  const [refreshing, startRefresh] = useTransition();

  // Month cells are too narrow for event labels under 640px; start on agenda there.
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );
  const view = mode || (narrow ? "agenda" : "bulan");
  const currentMonth = today.slice(0, 7);

  const hrefFor = (nextMonth: string, overrides: Partial<CalendarFilters> = {}) =>
    calendarHref(
      nextMonth,
      { room, mode, status, ...overrides },
      currentMonth,
    );

  function syncUrl(next: Partial<CalendarFilters>) {
    const filters = { room, mode, status, ...next };
    window.history.replaceState(null, "", calendarHref(monthKey, filters, currentMonth));
  }

  const filtered = useMemo(
    () =>
      events.filter(
        (event) =>
          (room === "semua" || event.ruang === room) &&
          (!status || event.status === status),
      ),
    [events, room, status],
  );

  const byDate = useMemo(() => {
    const map = new Map<string, Event[]>();
    for (const event of filtered) {
      const list = map.get(event.tanggal) ?? [];
      list.push(event);
      map.set(event.tanggal, list);
    }
    for (const list of map.values()) list.sort((a, b) => a.waktu.localeCompare(b.waktu));
    return map;
  }, [filtered]);

  const blockByDate = useMemo(
    () => new Map(blocks.map((block) => [block.tanggal, block])),
    [blocks],
  );
  const weeks = useMemo(() => buildWeeks(monthKey), [monthKey]);
  const agenda = useMemo(
    () => [...filtered].sort((a, b) => `${a.tanggal}${a.waktu}`.localeCompare(`${b.tanggal}${b.waktu}`)),
    [filtered],
  );

  const statusesPresent = CALENDAR_STATUSES.filter((key) => filtered.some((event) => event.status === key));
  const categoriesPresent = Array.from(new Set(filtered.map((event) => event.kategori)));

  const exportQuery = useMemo(() => {
    const query = new URLSearchParams({ bulan: monthKey });
    if (room !== "semua") query.set("ruang", room);
    if (status) query.set("status", status);
    return query.toString();
  }, [monthKey, room, status]);

  function changeRoom(value: string) {
    setRoom(value);
    syncUrl({ room: value });
  }

  function changeStatus(value: CalendarStatus | "") {
    setStatus(value);
    syncUrl({ status: value });
  }

  function changeMode(value: CalendarMode) {
    setMode(value);
    syncUrl({ mode: value });
  }

  function resetFilters() {
    setRoom("semua");
    setStatus("");
    window.history.replaceState(
      null,
      "",
      calendarHref(monthKey, { room: "semua", mode, status: "" }, currentMonth),
    );
  }

  function removeBlock(block: Block) {
    if (!window.confirm(`Hapus blokir tanggal ${formatDate(`${block.tanggal}T12:00:00+07:00`)}?`)) return;
    setRemovingId(block.id);
    startRemove(async () => {
      const formData = new FormData();
      formData.set("id", block.id);
      try {
        await unblockDate(formData);
        show("success", "Blokir dihapus");
      } catch (error) {
        show("danger", error instanceof Error ? error.message : "Gagal menghapus blokir");
      } finally {
        setRemovingId(null);
      }
    });
  }

  const dayEvents = selectedDay ? (byDate.get(selectedDay) ?? []) : [];
  const dayBlock = selectedDay ? blockByDate.get(selectedDay) : undefined;

  return (
    <div data-print="calendar" className="flex flex-col gap-4">
      <h2 className="hidden text-[18px] font-semibold capitalize text-(--dash-ink) print:block">
        Kalender {monthLabel}
      </h2>
      <p className="hidden text-[12px] text-(--dash-text-secondary) print:block">
        {filtered.length} sesi ·{" "}
        {room === "semua"
          ? "semua ruang"
          : (ROOMS.find((item) => item.id === room)?.nama ?? room)}{" "}
        · {status ? `status ${BOOKING_STATUS[status].label}` : "semua status"}
      </p>

      <div className="flex flex-wrap items-center gap-3 print:hidden">
        <div className="flex items-center gap-2">
          <Link
            href={hrefFor(shiftMonth(monthKey, -1))}
            aria-label="Bulan sebelumnya"
            className="grid size-10 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          >
            <IconChevronLeft size={18} />
          </Link>
          <p className="min-w-40 text-center text-[16px] font-semibold capitalize text-(--dash-ink)">
            {monthLabel}
          </p>
          <Link
            href={hrefFor(shiftMonth(monthKey, 1))}
            aria-label="Bulan berikutnya"
            className="grid size-10 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          >
            <IconChevronRight size={18} />
          </Link>
        </div>

        <Link href={hrefFor(currentMonth)} className={controlClass}>
          Hari ini
        </Link>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <BlockForm events={events} monthKey={monthKey} />
          <button
            type="button"
            onClick={() => startRefresh(() => router.refresh())}
            disabled={refreshing}
            className={controlClass}
            aria-label="Muat ulang kalender"
          >
            <IconRefresh size={15} className={refreshing ? "animate-spin motion-reduce:animate-none" : ""} />
            {refreshing ? "Memuat…" : "Muat ulang"}
          </button>
          <a href={`/api/dashboard/calendar-export?${exportQuery}`} className={controlClass}>
            <IconDownload size={15} />
            Ekspor ICS
          </a>
          <button type="button" onClick={() => window.print()} className={controlClass}>
            Cetak
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 print:hidden">
        <label className="sr-only" htmlFor="room-filter">
          Filter ruang
        </label>
        <select
          id="room-filter"
          value={room}
          onChange={(event) => changeRoom(event.target.value)}
          className={selectClass}
        >
          <option value="semua">Semua ruang</option>
          {ROOMS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.nama}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="status-filter">
          Filter status
        </label>
        <select
          id="status-filter"
          value={status}
          onChange={(event) => changeStatus(event.target.value as CalendarStatus | "")}
          className={selectClass}
        >
          <option value="">Semua status</option>
          {CALENDAR_STATUSES.map((key) => (
            <option key={key} value={key}>
              {BOOKING_STATUS[key].label}
            </option>
          ))}
        </select>

        <div className="flex rounded-(--dash-radius-pill) bg-(--dash-surface-muted) p-1">
          {(["bulan", "agenda"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => changeMode(item)}
              aria-pressed={view === item}
              className={`h-7 rounded-(--dash-radius-pill) px-3 text-[12px] font-medium capitalize ${
                view === item ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-text-secondary)"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {room !== "semua" || status ? (
          <button
            type="button"
            onClick={() => {
              resetFilters();
            }}
            className="text-[13px] font-medium text-(--dash-brand-700) hover:underline"
          >
            Reset filter
          </button>
        ) : null}
      </div>

      {statusesPresent.length > 0 || categoriesPresent.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-(--dash-text-secondary) print:hidden">
          {statusesPresent.map((key) => (
            <span key={key} className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 rounded-full ${TONE_CLASS[BOOKING_STATUS[key].tone].dot}`} />
              {BOOKING_STATUS[key].label}
            </span>
          ))}
          {categoriesPresent.map((key) => {
            const category = categoryMeta(key);
            return (
              <span key={key} className="inline-flex items-center gap-1.5">
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: category.color }} />
                {category.label}
              </span>
            );
          })}
        </div>
      ) : null}

      {view === "bulan" ? (
        <div className="overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
          <table className="w-full table-fixed border-collapse">
            <caption className="sr-only">
              Kalender {monthLabel}. {filtered.length} sesi
              {room === "semua" ? " di semua ruang" : ` di ${ROOMS.find((item) => item.id === room)?.nama ?? room}`}
              {status ? ` dengan status ${BOOKING_STATUS[status].label}` : ""}.
            </caption>
            <thead>
              <tr className="border-b border-(--dash-border) bg-(--dash-surface-muted) text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
                {WEEKDAYS.map((day) => (
                  <th key={day} scope="col" className="px-3 py-2 text-left">
                    {day}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week, index) => (
                <tr key={index}>
                  {week.map((iso, cell) =>
                    iso ? (
                      <td
                        key={iso}
                        className="h-[84px] border-b border-r border-(--dash-border) p-2 align-top print:h-[96px] sm:h-[112px] sm:print:h-[96px]"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedDay(iso)}
                            aria-label={`Lihat detail ${formatLongDate(`${iso}T12:00:00+07:00`)}`}
                            className={`tabular grid size-6 place-items-center rounded-full text-[12px] outline-none focus-visible:ring-2 focus-visible:ring-(--dash-ink) ${
                              iso === today
                                ? "bg-(--dash-ink) font-semibold text-(--dash-surface)"
                                : iso < today
                                  ? "text-(--dash-text-tertiary) hover:bg-(--dash-surface-muted)"
                                  : "text-(--dash-text-secondary) hover:bg-(--dash-surface-muted)"
                            }`}
                          >
                            {Number(iso.slice(-2))}
                          </button>
                          {(byDate.get(iso)?.length ?? 0) > 0 ? (
                            <span className="tabular text-[11px] text-(--dash-text-tertiary)">
                              {byDate.get(iso)?.length} sesi
                            </span>
                          ) : null}
                        </div>

                        {blockByDate.get(iso) ? (
                          <p
                            className="mt-1 truncate rounded-[6px] px-1.5 py-0.5 text-[11px] text-(--dash-text-secondary)"
                            style={{ backgroundImage: "var(--dash-hatch-muted)" }}
                            title={blockByDate.get(iso)?.alasan}
                          >
                            {blockByDate.get(iso)?.alasan}
                          </p>
                        ) : null}

                        <ul className="mt-1 flex flex-col gap-1">
                          {(byDate.get(iso) ?? []).slice(0, 3).map((event) => {
                            const category = categoryMeta(event.kategori);
                            const bookingStatus =
                              BOOKING_STATUS[event.status as keyof typeof BOOKING_STATUS];
                            return (
                              <li key={event.kode}>
                                <Link
                                  href={`/dashboard/bookings/${event.kode}`}
                                  aria-label={`${event.waktu} sampai ${event.selesai}, ${event.nama}, ${
                                    ROOMS.find((item) => item.id === event.ruang)?.nama ?? event.ruang
                                  }, status ${bookingStatus?.label ?? event.status}`}
                                  title={`${event.waktu}–${event.selesai} · ${event.nama} · ${bookingStatus?.label ?? event.status}`}
                                  className="flex items-center gap-1 truncate rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium text-[#1f1f1c]"
                                  style={{
                                    background: category.tint,
                                    borderLeft: `3px solid ${category.color}`,
                                  }}
                                >
                                  <span
                                    aria-hidden="true"
                                    className={`size-1.5 shrink-0 rounded-full ${TONE_CLASS[bookingStatus?.tone ?? "neutral"].dot}`}
                                  />
                                  <span className="truncate">
                                    {event.waktu} · {event.nama}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                          {(byDate.get(iso)?.length ?? 0) > 3 ? (
                            <li>
                              <button
                                type="button"
                                onClick={() => setSelectedDay(iso)}
                                className="px-1.5 text-[11px] font-medium text-(--dash-brand-700) hover:underline"
                              >
                                +{(byDate.get(iso)?.length ?? 0) - 3} lagi
                              </button>
                            </li>
                          ) : null}
                        </ul>
                      </td>
                    ) : (
                      <td
                        key={`blank-${index}-${cell}`}
                        className="h-[84px] border-b border-r border-(--dash-border) bg-(--dash-surface-muted)/40 print:h-[96px] sm:h-[112px] sm:print:h-[96px]"
                      />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6">
          {agenda.length === 0 ? (
            <EmptyState
              icon={<IconCalendar size={32} />}
              title="Tidak ada sesi di bulan ini"
              description="Sesi pada bulan yang dipilih akan muncul di sini, urut tanggal terdekat."
              action={
                room !== "semua" || status ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetFilters();
                    }}
                    className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
                  >
                    Reset filter
                  </button>
                ) : undefined
              }
            />
          ) : (
            <AgendaList events={agenda} />
          )}
        </div>
      )}

      {blocks.length > 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6 print:hidden">
          <h2 className="text-[16px] font-semibold text-(--dash-ink)">Tanggal diblokir bulan ini</h2>
          <ul className="mt-3 divide-y divide-(--dash-border)">
            {blocks.map((block) => (
              <li key={block.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                <span className={block.tanggal < today ? "text-(--dash-text-tertiary)" : "text-(--dash-ink)"}>
                  {formatDate(`${block.tanggal}T12:00:00+07:00`)} — {block.alasan}
                </span>
                <button
                  type="button"
                  disabled={removing}
                  onClick={() => removeBlock(block)}
                  className="text-[12px] font-medium text-(--dash-danger-text) hover:underline disabled:opacity-50"
                >
                  {removingId === block.id ? "Menghapus…" : "Hapus"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Modal
        open={selectedDay !== null}
        onClose={() => setSelectedDay(null)}
        title={selectedDay ? formatLongDate(`${selectedDay}T12:00:00+07:00`) : "Detail hari"}
        footer={
          <>
            <button
              type="button"
              onClick={() => setSelectedDay(null)}
              className="inline-flex h-10 items-center rounded-(--dash-radius-pill) px-4 text-[13px] font-medium text-(--dash-text-secondary)"
            >
              Tutup
            </button>
            {selectedDay ? (
              <Link
                href={`/dashboard/bookings/baru?tanggal=${selectedDay}${
                  room === "semua" ? "" : `&ruang=${room}`
                }`}
                className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
              >
                Booking baru
              </Link>
            ) : null}
          </>
        }
      >
        {selectedDay ? (
          <div className="flex flex-col gap-3">
            {dayBlock ? (
              <p
                className="rounded-[6px] px-2 py-1.5 text-[12px] text-(--dash-text-secondary)"
                style={{ backgroundImage: "var(--dash-hatch-muted)" }}
              >
                Diblokir: {dayBlock.alasan}
              </p>
            ) : null}
            {dayEvents.length === 0 ? (
              <p className="text-[13px] text-(--dash-text-tertiary)">Tidak ada sesi pada hari ini.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {dayEvents.map((event) => {
                  const bookingStatus =
                    BOOKING_STATUS[event.status as keyof typeof BOOKING_STATUS];
                  return (
                    <li key={event.kode}>
                      <Link
                        href={`/dashboard/bookings/${event.kode}`}
                        className="flex items-center gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 hover:bg-(--dash-surface-sunken)"
                      >
                        <span className="tabular w-[92px] shrink-0 text-[13px] font-medium text-(--dash-ink)">
                          {event.waktu}–{event.selesai}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] text-(--dash-ink)">{event.nama}</span>
                          <span className="block text-[12px] text-(--dash-text-secondary)">
                            {event.kode} · {ROOMS.find((item) => item.id === event.ruang)?.nama ?? event.ruang}
                          </span>
                        </span>
                        <StatusDot tone={bookingStatus?.tone ?? "neutral"}>
                          {bookingStatus?.label ?? event.status}
                        </StatusDot>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

function AgendaList({ events }: { events: Event[] }) {
  const grouped = new Map<string, Event[]>();
  for (const event of events) {
    const list = grouped.get(event.tanggal) ?? [];
    list.push(event);
    grouped.set(event.tanggal, list);
  }

  return (
    <div className="flex flex-col gap-6">
      {Array.from(grouped.entries()).map(([tanggal, list]) => (
        <section key={tanggal}>
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.06em] text-(--dash-text-secondary)">
            {formatLongDate(`${tanggal}T12:00:00+07:00`)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {list.map((event) => {
              const category = categoryMeta(event.kategori);
              const bookingStatus = BOOKING_STATUS[event.status as keyof typeof BOOKING_STATUS];
              return (
                <li key={event.kode}>
                  <Link
                    href={`/dashboard/bookings/${event.kode}`}
                    className="flex items-center gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 hover:bg-(--dash-surface-sunken)"
                  >
                    <span aria-hidden="true" className="h-10 w-1 rounded-full" style={{ background: category.color }} />
                    <span className="tabular w-[92px] shrink-0 text-[13px] font-medium text-(--dash-ink)">
                      {event.waktu}–{event.selesai}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[14px] text-(--dash-ink)">{event.nama}</span>
                      <span className="block text-[12px] text-(--dash-text-secondary)">
                        {event.kode} · {ROOMS.find((item) => item.id === event.ruang)?.nama ?? event.ruang}
                      </span>
                    </span>
                    <StatusDot tone={bookingStatus?.tone ?? "neutral"}>
                      {bookingStatus?.label ?? event.status}
                    </StatusDot>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}

/** Monday-first month grid, padded to whole weeks so the table has no gaps. */
function buildWeeks(monthKey: string): (string | null)[][] {
  const [year, month] = monthKey.split("-").map(Number) as [number, number];
  const first = new Date(Date.UTC(year, month - 1, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(`${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}
