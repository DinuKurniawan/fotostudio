"use client";

import { useMemo, useState, useSyncExternalStore, useTransition } from "react";
import Link from "next/link";
import { categoryMeta, formatDate, jakartaToday } from "@/lib/dashboard/format";
import { IconChevronLeft, IconChevronRight, IconCalendar } from "@/components/dashboard/icons";
import { EmptyState } from "@/components/dashboard/ui";
import { unblockDate } from "@/lib/dashboard/actions";
import { useToast } from "@/components/dashboard/overlay";

type Event = { kode: string; tanggal: string; waktu: string; nama: string; kategori: string; ruang: string; status: string };
type Block = { id: string; tanggal: string; alasan: string };

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const NARROW = "(max-width: 639px)";

function subscribeNarrow(onChange: () => void) {
  const query = window.matchMedia(NARROW);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const ROOMS = [
  { id: "studio-a", label: "Studio A" },
  { id: "studio-b", label: "Studio B" },
  { id: "self-photo", label: "Self-Photo" },
];

function jakartaCursor() {
  const [year, month] = jakartaToday().split("-").map(Number) as [number, number];
  return { year, month: month - 1 };
}

export function CalendarView({ events, blocks }: { events: Event[]; blocks: Block[] }) {
  const today = jakartaToday();
  const [cursor, setCursor] = useState(jakartaCursor);
  // Month cells are too narrow for event labels under 640px; start on agenda there.
  const narrow = useSyncExternalStore(
    subscribeNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );
  const [mode, setMode] = useState<"bulan" | "agenda" | null>(null);
  const view = mode ?? (narrow ? "agenda" : "bulan");
  const [room, setRoom] = useState("semua");
  const [pending, start] = useTransition();
  const { show } = useToast();

  const filtered = useMemo(
    () => events.filter((event) => room === "semua" || event.ruang === room),
    [events, room],
  );

  const cells = useMemo(() => buildMonth(cursor.year, cursor.month), [cursor]);
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(Date.UTC(cursor.year, cursor.month, 1)));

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

  const blockByDate = useMemo(() => new Map(blocks.map((block) => [block.tanggal, block])), [blocks]);

  const agenda = useMemo(
    () =>
      filtered
        .filter((event) => event.tanggal >= today)
        .sort((a, b) => `${a.tanggal}${a.waktu}`.localeCompare(`${b.tanggal}${b.waktu}`)),
    [filtered, today],
  );

  function removeBlock(id: string) {
    start(async () => {
      const formData = new FormData();
      formData.set("id", id);
      try {
        await unblockDate(formData);
        show("success", "Blokir dihapus");
      } catch {
        show("danger", "Gagal menghapus blokir");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Bulan sebelumnya"
            onClick={() => setCursor(({ year, month }) => (month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 }))}
            className="grid size-10 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          >
            <IconChevronLeft size={18} />
          </button>
          <p className="min-w-40 text-center text-[16px] font-semibold capitalize text-(--dash-ink)">{monthLabel}</p>
          <button
            type="button"
            aria-label="Bulan berikutnya"
            onClick={() => setCursor(({ year, month }) => (month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 }))}
            className="grid size-10 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          >
            <IconChevronRight size={18} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCursor(jakartaCursor())}
          className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink)"
        >
          Hari ini
        </button>

        <div className="ml-auto flex items-center gap-2">
          <label className="sr-only" htmlFor="room-filter">
            Filter ruang
          </label>
          <select
            id="room-filter"
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] text-(--dash-ink) outline-none"
          >
            <option value="semua">Semua ruang</option>
            {ROOMS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <div className="flex rounded-(--dash-radius-pill) bg-(--dash-surface-muted) p-1">
            {(["bulan", "agenda"] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setMode(item)}
                aria-pressed={view === item}
                className={`h-7 rounded-(--dash-radius-pill) px-3 text-[12px] font-medium capitalize ${view === item ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-text-secondary)"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === "bulan" ? (
        <div className="overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
          <div className="grid grid-cols-7 border-b border-(--dash-border) bg-(--dash-surface-muted) text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
            {WEEKDAYS.map((day) => (
              <span key={day} className="px-3 py-2">
                {day}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7">
            {cells.map((iso, index) => {
              if (!iso) return <div key={`blank-${index}`} className="min-h-[84px] border-b border-r border-(--dash-border) bg-(--dash-surface-muted)/40 sm:min-h-[110px]" />;
              const dayEvents = byDate.get(iso) ?? [];
              const block = blockByDate.get(iso);
              const isToday = iso === today;
              return (
                <div key={iso} className="min-h-[84px] border-b border-r border-(--dash-border) p-2 sm:min-h-[110px]">
                  <span
                    className={`tabular inline-grid size-6 place-items-center rounded-full text-[12px] ${
                      isToday ? "bg-(--dash-ink) font-semibold text-(--dash-surface)" : "text-(--dash-text-secondary)"
                    }`}
                  >
                    {Number(iso.slice(-2))}
                  </span>

                  {block ? (
                    <p
                      className="mt-1 truncate rounded-[6px] px-1.5 py-0.5 text-[11px] text-(--dash-text-secondary)"
                      style={{ backgroundImage: "var(--dash-hatch-muted)" }}
                      title={block.alasan}
                    >
                      {block.alasan}
                    </p>
                  ) : null}

                  <ul className="mt-1 flex flex-col gap-1">
                    {dayEvents.slice(0, 3).map((event) => {
                      const category = categoryMeta(event.kategori);
                      return (
                        <li key={event.kode}>
                          <Link
                            href={`/dashboard/bookings/${event.kode}`}
                            title={`${event.waktu} · ${event.nama} · ${event.ruang}`}
                            className="block truncate rounded-[6px] px-1.5 py-0.5 text-[11px] font-medium text-[#1f1f1c]"
                            style={{ background: category.tint, borderLeft: `3px solid ${category.color}` }}
                          >
                            {event.waktu} · {event.nama}
                          </Link>
                        </li>
                      );
                    })}
                    {dayEvents.length > 3 ? (
                      <li className="px-1.5 text-[11px] text-(--dash-text-tertiary)">+{dayEvents.length - 3} lagi</li>
                    ) : null}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6">
          {agenda.length === 0 ? (
            <EmptyState
              icon={<IconCalendar size={32} />}
              title="Belum ada sesi mendatang"
              description="Sesi dari booking aktif akan muncul di sini, urut tanggal terdekat."
            />
          ) : (
            <AgendaList events={agenda} />
          )}
        </div>
      )}

      {blocks.length > 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6">
          <h2 className="text-[16px] font-semibold text-(--dash-ink)">Tanggal diblokir</h2>
          <ul className="mt-3 divide-y divide-(--dash-border)">
            {blocks.map((block) => (
              <li key={block.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                <span className="text-(--dash-ink)">
                  {formatDate(`${block.tanggal}T12:00:00+07:00`)} — {block.alasan}
                </span>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => removeBlock(block.id)}
                  className="text-[12px] font-medium text-(--dash-danger-text) hover:underline disabled:opacity-50"
                >
                  Hapus
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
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
            {formatDate(`${tanggal}T12:00:00+07:00`)}
          </h2>
          <ul className="mt-2 flex flex-col gap-2">
            {list.map((event) => {
              const category = categoryMeta(event.kategori);
              return (
                <li key={event.kode}>
                  <Link
                    href={`/dashboard/bookings/${event.kode}`}
                    className="flex items-center gap-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 hover:bg-(--dash-surface-sunken)"
                  >
                    <span aria-hidden="true" className="h-10 w-1 rounded-full" style={{ background: category.color }} />
                    <span className="tabular w-14 text-[13px] font-medium text-(--dash-ink)">{event.waktu}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-(--dash-ink)">{event.nama}</span>
                    <span className="text-[12px] text-(--dash-text-secondary)">{event.ruang}</span>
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

function buildMonth(year: number, month: number): (string | null)[] {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day += 1) {
    cells.push(`${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`);
  }
  return cells;
}
