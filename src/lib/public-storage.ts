/** Browser storage shared by the public booking flow. Everything here is
 *  optional: private mode, disabled storage, or a corrupt value must degrade to
 *  "no draft" rather than break the page. */

export const BOOKING_DRAFT_KEY = "lc-booking-draft";
export const BOOKING_SELECTION_KEY = "lc-booking-selection";
export const PORTFOLIO_CATEGORY_KEY = "lc-portofolio-kategori";
export const PORTFOLIO_CATEGORY_COOKIE = "lc-portofolio-kategori";
export const SELECTION_EVENT = "lc-selection-change";

const DRAFT_VERSION = 1;
const DRAFT_TTL_MS = 24 * 60 * 60 * 1000;
const CLOCK_SKEW_MS = 5 * 60 * 1000;
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export type StoredPackage = { id: string; nama: string; harga: number };

export type BookingSelection = {
  paket: StoredPackage | null;
  addons: StoredPackage[];
  updatedAt: number;
};

export type BookingDraft = {
  version: 1;
  step: number;
  paketId: string;
  addonIds: string[];
  tanggal: string;
  waktu: string;
  ruang: string;
  nama: string;
  whatsapp: string;
  email: string;
  jumlahOrang: string;
  catatan: string;
  kodePromo: string;
  setuju: boolean;
  updatedAt: number;
};

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function list(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string" && entry.length > 0)
    .slice(0, maxItems)
    .map((entry) => entry.slice(0, 100));
}

function storedPackage(value: unknown): StoredPackage | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const id = text(record.id, 120);
  const nama = text(record.nama, 120);
  const harga = Number(record.harga);
  if (!id || !nama || !Number.isFinite(harga) || harga < 0) return null;
  return { id, nama, harga: Math.round(harga) };
}

/** Stored values are untrusted (users can edit them by hand), so every read
 *  goes through this shape check instead of casting. */
export function parseBookingSelection(value: unknown): BookingSelection | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const paket = record.paket === null ? null : storedPackage(record.paket);
  const addons = Array.isArray(record.addons)
    ? record.addons.map(storedPackage).filter((entry): entry is StoredPackage => entry !== null).slice(0, 20)
    : [];
  if (record.paket !== null && !paket) return null;
  if (!paket && addons.length === 0) return null;
  const updatedAt = Number(record.updatedAt);
  return {
    paket,
    addons,
    updatedAt: Number.isFinite(updatedAt) ? updatedAt : 0,
  };
}

export function parseBookingDraft(value: unknown, now = Date.now()): BookingDraft | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const updatedAt = Number(record.updatedAt);
  const step = Number(record.step);
  if (record.version !== DRAFT_VERSION) return null;
  if (
    !Number.isFinite(updatedAt) ||
    updatedAt > now + CLOCK_SKEW_MS ||
    now - updatedAt > DRAFT_TTL_MS
  ) {
    return null;
  }
  if (!Number.isInteger(step) || step < 1 || step > 4) return null;
  return {
    version: DRAFT_VERSION,
    step,
    paketId: text(record.paketId, 120),
    addonIds: list(record.addonIds, 20),
    tanggal: text(record.tanggal, 10),
    waktu: text(record.waktu, 5),
    ruang: text(record.ruang, 40),
    nama: text(record.nama, 120),
    whatsapp: text(record.whatsapp, 24),
    email: text(record.email, 160),
    jumlahOrang: text(record.jumlahOrang, 4),
    catatan: text(record.catatan, 2000),
    kodePromo: text(record.kodePromo, 40),
    setuju: record.setuju === true,
    updatedAt,
  };
}

function store(kind: "local" | "session"): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function read<T>(kind: "local" | "session", key: string, parse: (value: unknown) => T | null): T | null {
  const target = store(kind);
  if (!target) return null;
  try {
    const raw = target.getItem(key);
    return raw === null ? null : parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

function write(kind: "local" | "session", key: string, value: unknown): boolean {
  const target = store(kind);
  if (!target) return false;
  try {
    target.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function remove(kind: "local" | "session", key: string) {
  const target = store(kind);
  if (!target) return;
  try {
    target.removeItem(key);
  } catch {
    // Storage can be unavailable after a browser privacy change; nothing to do.
  }
}

export function readBookingSelection(): BookingSelection | null {
  return read("local", BOOKING_SELECTION_KEY, parseBookingSelection);
}

function notifySelection() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(SELECTION_EVENT));
}

export function updateBookingSelection(
  mutate: (current: BookingSelection) => BookingSelection,
): BookingSelection | null {
  const current = readBookingSelection() ?? { paket: null, addons: [], updatedAt: 0 };
  const next = parseBookingSelection({ ...mutate(current), updatedAt: Date.now() });
  if (!next) {
    clearBookingSelection();
    return null;
  }
  if (write("local", BOOKING_SELECTION_KEY, next)) notifySelection();
  return next;
}

export function clearBookingSelection() {
  remove("local", BOOKING_SELECTION_KEY);
  notifySelection();
}

/** Same-tab changes do not fire `storage`, so components also listen to a
 *  custom event; cross-tab updates still arrive through the native event. */
export function subscribeSelection(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === BOOKING_SELECTION_KEY) listener();
  };
  window.addEventListener(SELECTION_EVENT, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SELECTION_EVENT, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function readBookingDraft(now = Date.now()): BookingDraft | null {
  return read("session", BOOKING_DRAFT_KEY, (value) => parseBookingDraft(value, now));
}

export function writeBookingDraft(
  draft: Omit<BookingDraft, "version" | "updatedAt">,
): void {
  write("session", BOOKING_DRAFT_KEY, {
    ...draft,
    version: DRAFT_VERSION,
    updatedAt: Date.now(),
  });
}

export function clearBookingDraft() {
  remove("session", BOOKING_DRAFT_KEY);
}

/** Mirrored to a cookie so `/portofolio` can render the remembered filter on
 *  the server; localStorage keeps the same choice available if cookies are off. */
export function rememberCategory(slug: string | null) {
  const value = slug ?? "";
  const target = store("local");
  try {
    if (value) target?.setItem(PORTFOLIO_CATEGORY_KEY, value);
    else target?.removeItem(PORTFOLIO_CATEGORY_KEY);
  } catch {
    // Preference only: failing to persist it must not block navigation.
  }
  if (typeof document !== "undefined") {
    document.cookie = `${PORTFOLIO_CATEGORY_COOKIE}=${encodeURIComponent(value)}; path=/; max-age=${
      value ? COOKIE_MAX_AGE : 0
    }; samesite=lax`;
  }
}

export function readRememberedCategory(): string | null {
  const target = store("local");
  if (!target) return null;
  try {
    const value = target.getItem(PORTFOLIO_CATEGORY_KEY);
    return value ? value.slice(0, 40) : null;
  } catch {
    return null;
  }
}
