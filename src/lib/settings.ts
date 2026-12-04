import { z } from "zod";
import { siteConfig } from "@/lib/site-config";

/** Settings are JSON documents in the existing `site_settings` table, so no
 *  schema migration is needed. Keys are versionless; schemas handle defaults. */

export const settingsKeys = {
  payment: "settings.payment",
  booking: "settings.booking",
  integration: "settings.integration",
  seo: "settings.seo",
  notifications: (userId: string) => `settings.notifications.${userId}`,
  sessionEpoch: (userId: string) => `settings.session-epoch.${userId}`,
  security: (userId: string) => `settings.security.${userId}`,
  devices: (userId: string) => `settings.devices.${userId}`,
  loginHistory: (userId: string) => `settings.login-history.${userId}`,
} as const;

export const paymentSettingsSchema = z.object({
  dpPercent: z.number().int("DP harus bilangan bulat").min(1, "DP minimal 1%").max(100, "DP maksimal 100%"),
  dueDays: z.number().int("Jatuh tempo harus bilangan bulat").min(1, "Minimal 1 hari").max(90, "Maksimal 90 hari"),
  /** Monthly revenue target shown on the overview and reports. */
  revenueTarget: z
    .number()
    .int("Target harus bilangan bulat")
    .min(0, "Target tidak boleh negatif")
    .max(10_000_000_000, "Target terlalu besar")
    .default(55_000_000),
  bankName: z.string().trim().max(60).default(""),
  accountNumber: z.string().trim().max(40).default(""),
  accountHolder: z.string().trim().max(80).default(""),
  instructions: z.string().trim().max(600).default(""),
});

export type PaymentSettings = z.infer<typeof paymentSettingsSchema>;

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  dpPercent: 30,
  dueDays: 7,
  revenueTarget: 55_000_000,
  bankName: "",
  accountNumber: "",
  accountHolder: "",
  instructions: "",
};

export const notificationPreferencesSchema = z.object({
  messages: z.boolean().default(true),
  bookings: z.boolean().default(true),
  payments: z.boolean().default(true),
});

export type NotificationPreferences = z.infer<typeof notificationPreferencesSchema>;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  messages: true,
  bookings: true,
  payments: true,
};

/** Booking policy that used to live in `BOOKING_CONFIG`. Stored as JSON, so a
 *  change never needs a migration; the constants remain the defaults. */
export const bookingSettingsSchema = z
  .object({
    openHour: z.number().int("Jam buka harus bilangan bulat").min(0, "Jam buka minimal 0").max(23, "Jam buka maksimal 23"),
    closeHour: z.number().int("Jam tutup harus bilangan bulat").min(1, "Jam tutup minimal 1").max(24, "Jam tutup maksimal 24"),
    slotStepMinutes: z.number().int().refine((value) => [15, 30, 60].includes(value), {
      message: "Jarak slot harus 15, 30, atau 60 menit",
    }),
    maxPeople: z.number().int("Maksimal orang harus bilangan bulat").min(1, "Minimal 1 orang").max(100, "Maksimal 100 orang"),
    holdMinutes: z.number().int("Penahanan slot harus bilangan bulat").min(5, "Minimal 5 menit").max(120, "Maksimal 120 menit"),
    closedWeekdays: z
      .array(z.number().int().min(0).max(6))
      .max(7)
      .refine((days) => new Set(days).size === days.length, "Hari tutup tidak boleh dobel"),
  })
  .refine((value) => value.closeHour > value.openHour, {
    message: "Jam tutup harus setelah jam buka",
    path: ["closeHour"],
  });

export type BookingSettings = z.infer<typeof bookingSettingsSchema>;

export const DEFAULT_BOOKING_SETTINGS: BookingSettings = {
  openHour: 9,
  closeHour: 18,
  slotStepMinutes: 30,
  maxPeople: 20,
  holdMinutes: 10,
  closedWeekdays: [0],
};

export const securitySettingsSchema = z.object({
  /** AES-GCM sealed TOTP secret; empty until 2FA is set up. */
  totpSecret: z.string().max(400).default(""),
  /** ISO timestamp; empty while a setup is pending. */
  totpEnabledAt: z.string().max(40).default(""),
  /** SHA-256 hashes of one-time recovery codes. */
  recoveryHashes: z.array(z.string().regex(/^[a-f0-9]{64}$/)).max(20).default([]),
});

export type SecuritySettings = z.infer<typeof securitySettingsSchema>;

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  totpSecret: "",
  totpEnabledAt: "",
  recoveryHashes: [],
};

export const deviceSessionSchema = z.object({
  id: z.string().regex(/^[a-f0-9]{32}$/),
  userAgent: z.string().max(400).default(""),
  ip: z.string().max(64).default(""),
  createdAt: z.string().max(40),
  lastSeenAt: z.string().max(40),
});

export type DeviceSession = z.infer<typeof deviceSessionSchema>;

export const deviceListSchema = z.array(deviceSessionSchema).max(20);

export const loginEventSchema = z.object({
  at: z.string().max(40),
  ip: z.string().max(64).default(""),
  userAgent: z.string().max(400).default(""),
  ok: z.boolean(),
});

export type LoginEvent = z.infer<typeof loginEventSchema>;

export const loginHistorySchema = z.array(loginEventSchema).max(10);

export const integrationSettingsSchema = z.object({
  calendarToken: z.string().trim().max(128).default(""),
  calendarEnabled: z.boolean().default(false),
});

export type IntegrationSettings = z.infer<typeof integrationSettingsSchema>;

export const DEFAULT_INTEGRATION_SETTINGS: IntegrationSettings = {
  calendarToken: "",
  calendarEnabled: false,
};

export const seoSettingsSchema = z.object({
  defaultTitle: z.string().trim().min(1, "Judul wajib diisi").max(70, "Judul maksimal 70 karakter"),
  defaultDescription: z
    .string()
    .trim()
    .min(1, "Deskripsi wajib diisi")
    .max(160, "Deskripsi maksimal 160 karakter"),
  keywords: z.string().trim().max(200, "Kata kunci maksimal 200 karakter").default(""),
  measurementId: z
    .string()
    .trim()
    .max(32)
    .refine((value) => value === "" || /^G-[A-Z0-9]{4,20}$/.test(value), {
      message: "ID GA4 harus berformat G-XXXXXXXXXX",
    })
    .default(""),
});

export type SeoSettings = z.infer<typeof seoSettingsSchema>;

export const DEFAULT_SEO_SETTINGS: SeoSettings = {
  defaultTitle: siteConfig.name,
  defaultDescription: siteConfig.description,
  keywords: "",
  measurementId: "",
};

export type SettingsSection =
  | "profil"
  | "pengguna"
  | "pembayaran"
  | "booking"
  | "notifikasi"
  | "integrasi"
  | "seo"
  | "keamanan"
  | "tampilan";

export const SETTINGS_SECTIONS: {
  id: SettingsSection;
  label: string;
  description: string;
  roles: readonly ("OWNER" | "STAFF" | "EDITOR")[];
}[] = [
  {
    id: "profil",
    label: "Profil bisnis",
    description: "Identitas, kontak, alamat, peta, dan jam studio yang tampil di situs.",
    roles: ["OWNER", "EDITOR"],
  },
  {
    id: "pengguna",
    label: "Pengguna & Peran",
    description: "Akun tim, status aktif, dan login terakhir.",
    roles: ["OWNER"],
  },
  {
    id: "pembayaran",
    label: "Pembayaran",
    description: "DP, rekening transfer, dan jatuh tempo invoice.",
    roles: ["OWNER"],
  },
  {
    id: "booking",
    label: "Preferensi booking",
    description: "Jam operasional, jarak slot, kapasitas, dan penahanan slot.",
    roles: ["OWNER"],
  },
  {
    id: "notifikasi",
    label: "Notifikasi",
    description: "Pilih peringatan dashboard yang ingin kamu lihat.",
    roles: ["OWNER", "STAFF", "EDITOR"],
  },
  {
    id: "integrasi",
    label: "Integrasi",
    description: "Kalender langganan dan kanal komunikasi.",
    roles: ["OWNER"],
  },
  {
    id: "seo",
    label: "SEO & Analytics",
    description: "Metadata default dan pengukuran kunjungan.",
    roles: ["OWNER", "EDITOR"],
  },
  {
    id: "keamanan",
    label: "Keamanan",
    description: "Kata sandi dan sesi akunmu.",
    roles: ["OWNER", "STAFF", "EDITOR"],
  },
  {
    id: "tampilan",
    label: "Tampilan",
    description: "Tema dashboard dan format data.",
    roles: ["OWNER", "STAFF", "EDITOR"],
  },
];

export function settingsSectionFor(
  role: "OWNER" | "STAFF" | "EDITOR",
  requested: string | undefined,
): SettingsSection {
  const allowed = SETTINGS_SECTIONS.filter((section) => section.roles.includes(role));
  const match = allowed.find((section) => section.id === requested);
  return match?.id ?? allowed[0]?.id ?? "tampilan";
}

export function canUseSettingsSection(
  role: "OWNER" | "STAFF" | "EDITOR",
  section: SettingsSection,
): boolean {
  return SETTINGS_SECTIONS.some((item) => item.id === section && item.roles.includes(role));
}
