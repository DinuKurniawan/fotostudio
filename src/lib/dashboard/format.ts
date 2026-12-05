/** Shared dashboard formatting + label maps. Safe on both server and client. */

export type Tone = "success" | "danger" | "warning" | "info" | "neutral" | "brand";

export const TONE_CLASS: Record<Tone, { dot: string; text: string; bg: string }> = {
  success: { dot: "bg-(--dash-success)", text: "text-(--dash-success-text)", bg: "bg-(--dash-success-bg)" },
  danger: { dot: "bg-(--dash-danger)", text: "text-(--dash-danger-text)", bg: "bg-(--dash-danger-bg)" },
  warning: { dot: "bg-(--dash-warning)", text: "text-(--dash-warning-text)", bg: "bg-(--dash-warning-bg)" },
  info: { dot: "bg-(--dash-info)", text: "text-(--dash-info-text)", bg: "bg-(--dash-info-bg)" },
  neutral: { dot: "bg-(--dash-neutral)", text: "text-(--dash-neutral-text)", bg: "bg-(--dash-neutral-bg)" },
  brand: { dot: "bg-(--dash-brand-500)", text: "text-(--dash-brand-700)", bg: "bg-(--dash-brand-50)" },
};

export const BOOKING_STATUS = {
  PENDING: { label: "Pending", tone: "warning" },
  CONFIRMED: { label: "Confirmed", tone: "info" },
  IN_PROGRESS: { label: "In Progress", tone: "brand" },
  COMPLETED: { label: "Completed", tone: "success" },
  CANCELLED: { label: "Cancelled", tone: "danger" },
  REJECTED: { label: "Rejected", tone: "danger" },
  REFUNDED: { label: "Refunded", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const PAYMENT_STATUS = {
  UNPAID: { label: "Belum bayar", tone: "danger" },
  DP_PAID: { label: "DP dibayar", tone: "warning" },
  PAID: { label: "Lunas", tone: "success" },
  REFUNDED: { label: "Refund", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const INVOICE_STATUS = {
  DRAFT: { label: "Draft", tone: "neutral" },
  SENT: { label: "Terkirim", tone: "info" },
  PAID: { label: "Lunas", tone: "success" },
  OVERDUE: { label: "Terlambat", tone: "danger" },
  VOID: { label: "Void", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const PAYMENT_METHOD_LABEL = {
  TRANSFER: "Transfer",
  CASH: "Tunai",
  VA: "Virtual Account",
  EWALLET: "E-wallet",
  QRIS: "QRIS",
  CARD: "Kartu",
} as const satisfies Record<string, string>;

export const MESSAGE_STATUS = {
  NEW: { label: "Baru", tone: "info" },
  READ: { label: "Dibaca", tone: "neutral" },
  REPLIED: { label: "Dibalas", tone: "success" },
  ARCHIVED: { label: "Arsip", tone: "neutral" },
  SPAM: { label: "Spam", tone: "danger" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const MESSAGE_PRIORITY = {
  LOW: { label: "Rendah", tone: "neutral" },
  NORMAL: { label: "Normal", tone: "neutral" },
  HIGH: { label: "Prioritas", tone: "warning" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const REVIEW_STATUS = {
  PENDING: { label: "Pending", tone: "warning" },
  APPROVED: { label: "Tampil", tone: "success" },
  HIDDEN: { label: "Disembunyikan", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const CONTENT_STATUS = {
  DRAFT: { label: "Draft", tone: "neutral" },
  SCHEDULED: { label: "Terjadwal", tone: "info" },
  PUBLISHED: { label: "Terbit", tone: "success" },
  ARCHIVED: { label: "Arsip", tone: "neutral" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const APPLICANT_STATUS = {
  SCREENING: { label: "Seleksi berkas", tone: "info" },
  TEST: { label: "Tes", tone: "warning" },
  INTERVIEW: { label: "Wawancara", tone: "brand" },
  OFFER: { label: "Penawaran", tone: "success" },
  HIRED: { label: "Diterima", tone: "success" },
  REJECTED: { label: "Ditolak", tone: "danger" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const JOB_STATUS = {
  DRAFT: { label: "Draft", tone: "neutral" },
  OPEN: { label: "Dibuka", tone: "success" },
  CLOSED: { label: "Ditutup", tone: "danger" },
} as const satisfies Record<string, { label: string; tone: Tone }>;

export const BOOKING_FLOW: Record<
  keyof typeof BOOKING_STATUS,
  (keyof typeof BOOKING_STATUS)[]
> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["IN_PROGRESS", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "CANCELLED"],
  COMPLETED: ["REFUNDED"],
  CANCELLED: [],
  REJECTED: [],
  REFUNDED: [],
};

export const ROLE_LABEL = {
  OWNER: "Owner",
  STAFF: "Staf",
  EDITOR: "Editor",
} as const;

export const CATEGORY_META: Record<string, { label: string; color: string; tint: string; initial: string }> = {
  wedding: { label: "Wedding", color: "var(--cat-wedding)", tint: "var(--dash-brand-50)", initial: "W" },
  graduation: { label: "Graduation", color: "var(--cat-graduation)", tint: "var(--dash-info-bg)", initial: "G" },
  family: { label: "Family", color: "var(--cat-family)", tint: "var(--dash-success-bg)", initial: "F" },
  product: { label: "Product", color: "var(--cat-product)", tint: "#EFEAFC", initial: "P" },
  studio: { label: "Self-Photo", color: "var(--cat-selfphoto)", tint: "#FBF1D9", initial: "S" },
};

export function categoryMeta(key: string) {
  const label =
    key
      .split("-")
      .filter(Boolean)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ") || key;
  return CATEGORY_META[key] ?? { label, color: "var(--dash-neutral)", tint: "var(--dash-neutral-bg)", initial: key.slice(0, 1).toUpperCase() };
}

const rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function rp(value: number | null | undefined): string {
  if (value === null || value === undefined) return "–";
  return `Rp ${rupiah.format(value)}`;
}

export function compactRp(value: number): string {
  if (value >= 1_000_000_000) return `Rp ${(value / 1_000_000_000).toFixed(1).replace(".", ",")} M`;
  if (value >= 1_000_000) return `Rp ${(value / 1_000_000).toFixed(1).replace(".", ",")} jt`;
  if (value >= 1_000) return `Rp ${(value / 1_000).toFixed(0)} rb`;
  return `Rp ${value}`;
}

const shortDate = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const longDate = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatDate(value: Date | string): string {
  return shortDate.format(new Date(value));
}

const dateTime = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

export function formatDateTime(value: Date | string): string {
  return dateTime.format(new Date(value));
}

export function formatLongDate(value: Date | string): string {
  return longDate.format(new Date(value));
}

export function toIsoDate(value: Date | string): string {
  return new Date(value).toISOString().slice(0, 10);
}

const jakartaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** YYYY-MM-DD on the Asia/Jakarta calendar. */
export function jakartaToday(now = new Date()): string {
  return jakartaDate.format(now);
}

/** First instant of an Asia/Jakarta month — for timestamp columns, not @db.Date. */
export function jakartaMonthStart(now = new Date(), monthOffset = 0): Date {
  const [year, month] = jakartaToday(now).split("-").map(Number) as [number, number];
  return new Date(Date.UTC(year, month - 1 + monthOffset, 1) - 7 * 3_600_000);
}

export function relativeTime(value: Date | string): string {
  const then = new Date(value).getTime();
  const diff = Date.now() - then;
  const minutes = Math.round(diff / 60_000);
  if (minutes < 1) return "baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return formatDate(value);
}

/** Greeting by Asia/Jakarta clock — DESIGN-DASHBOARD.md §7 microcopy. */
export function greeting(now = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit", hour12: false }).format(now),
  );
  if (hour >= 5 && hour < 11) return "Selamat pagi";
  if (hour >= 11 && hour < 15) return "Selamat siang";
  if (hour >= 15 && hour < 18) return "Selamat sore";
  return "Selamat malam";
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}

/** Deterministic tint per name, so an avatar always looks the same. */
export function avatarTint(name: string): string {
  const palette = [
    "var(--dash-brand-50)",
    "var(--dash-info-bg)",
    "var(--dash-success-bg)",
    "var(--dash-warning-bg)",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) % 9973;
  return palette[hash % palette.length]!;
}
