import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_BOOKING_SETTINGS,
  DEFAULT_INTEGRATION_SETTINGS,
  DEFAULT_NOTIFICATION_PREFERENCES,
  DEFAULT_PAYMENT_SETTINGS,
  DEFAULT_SECURITY_SETTINGS,
  DEFAULT_SEO_SETTINGS,
  bookingSettingsSchema,
  deviceListSchema,
  integrationSettingsSchema,
  loginHistorySchema,
  notificationPreferencesSchema,
  paymentSettingsSchema,
  securitySettingsSchema,
  seoSettingsSchema,
  settingsKeys,
  type BookingSettings,
  type DeviceSession,
  type IntegrationSettings,
  type LoginEvent,
  type NotificationPreferences,
  type PaymentSettings,
  type SecuritySettings,
  type SeoSettings,
} from "@/lib/settings";
import { SESSION_TTL_MS } from "@/lib/auth/policy";

const PUBLIC_TAG = "public-content";

type Schema<T> = { safeParse: (value: unknown) => { success: true; data: T } | { success: false } };

async function readSetting<T>(key: string, schema: Schema<T>, fallback: T): Promise<T> {
  const row = await prisma.siteSetting.findUnique({ where: { key }, select: { value: true } });
  if (!row) return fallback;
  const parsed = schema.safeParse(row.value);
  return parsed.success ? parsed.data : fallback;
}

async function writeSetting(key: string, value: unknown): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value: value as object },
    create: { key, value: value as object },
  });
}

export function getPaymentSettings(): Promise<PaymentSettings> {
  return readSetting(settingsKeys.payment, paymentSettingsSchema, DEFAULT_PAYMENT_SETTINGS);
}

/** DP percentage quoted in public copy; cached so static pages can read it. */
export async function getPublicDpPercent(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);
  const payment = await readSetting(
    settingsKeys.payment,
    paymentSettingsSchema,
    DEFAULT_PAYMENT_SETTINGS,
  );
  return payment.dpPercent;
}

export function savePaymentSettings(value: PaymentSettings): Promise<void> {
  return writeSetting(settingsKeys.payment, value);
}

export function getBookingSettings(): Promise<BookingSettings> {
  return readSetting(settingsKeys.booking, bookingSettingsSchema, DEFAULT_BOOKING_SETTINGS);
}

/** Bookable session window shown on public pages; cached for static renders. */
export async function getPublicBookingPolicy(): Promise<
  Pick<BookingSettings, "openHour" | "closeHour" | "closedWeekdays" | "maxPeople">
> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);
  const booking = await readSetting(
    settingsKeys.booking,
    bookingSettingsSchema,
    DEFAULT_BOOKING_SETTINGS,
  );
  return {
    openHour: booking.openHour,
    closeHour: booking.closeHour,
    closedWeekdays: booking.closedWeekdays,
    maxPeople: booking.maxPeople,
  };
}

export function saveBookingSettings(value: BookingSettings): Promise<void> {
  return writeSetting(settingsKeys.booking, value);
}

export function getNotificationPreferences(userId: string): Promise<NotificationPreferences> {
  return readSetting(
    settingsKeys.notifications(userId),
    notificationPreferencesSchema,
    DEFAULT_NOTIFICATION_PREFERENCES,
  );
}

export function saveNotificationPreferences(
  userId: string,
  value: NotificationPreferences,
): Promise<void> {
  return writeSetting(settingsKeys.notifications(userId), value);
}

export function getIntegrationSettings(): Promise<IntegrationSettings> {
  return readSetting(
    settingsKeys.integration,
    integrationSettingsSchema,
    DEFAULT_INTEGRATION_SETTINGS,
  );
}

export function saveIntegrationSettings(value: IntegrationSettings): Promise<void> {
  return writeSetting(settingsKeys.integration, value);
}

export function getManageSeoSettings(): Promise<SeoSettings> {
  return readSetting(settingsKeys.seo, seoSettingsSchema, DEFAULT_SEO_SETTINGS);
}

/** Public pages share a cache tag with the editable public content. */
export async function getPublicSeoSettings(): Promise<SeoSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PUBLIC_TAG);
  return readSetting(settingsKeys.seo, seoSettingsSchema, DEFAULT_SEO_SETTINGS);
}

export function saveSeoSettings(value: SeoSettings): Promise<void> {
  return writeSetting(settingsKeys.seo, value);
}

/** A monotonically increasing counter embedded in session tokens. Bumping it
 *  invalidates every token for that user without a session table. */
export async function getSessionEpoch(userId: string): Promise<number> {
  const row = await prisma.siteSetting.findUnique({
    where: { key: settingsKeys.sessionEpoch(userId) },
    select: { value: true },
  });
  const value = row?.value;
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : 0;
}

export async function bumpSessionEpoch(userId: string): Promise<number> {
  const next = (await getSessionEpoch(userId)) + 1;
  await writeSetting(settingsKeys.sessionEpoch(userId), next);
  return next;
}

export function getSecuritySettings(userId: string): Promise<SecuritySettings> {
  return readSetting(settingsKeys.security(userId), securitySettingsSchema, DEFAULT_SECURITY_SETTINGS);
}

export function saveSecuritySettings(userId: string, value: SecuritySettings): Promise<void> {
  return writeSetting(settingsKeys.security(userId), value);
}

/** Device rows are JSON in `site_settings`: no session table, no migration.
 *  Read-modify-write is safe enough for a studio-sized team; a future busy
 *  multi-device setup would move this to its own table. */
export async function listDevices(userId: string): Promise<DeviceSession[]> {
  return readSetting(settingsKeys.devices(userId), deviceListSchema, []);
}

/** Returns true when this browser (IP + user agent) was not seen before. */
export async function addDevice(userId: string, device: DeviceSession): Promise<boolean> {
  const cutoff = Date.now() - SESSION_TTL_MS;
  const devices = await listDevices(userId);
  const known = devices.some(
    (entry) => entry.ip === device.ip && entry.userAgent === device.userAgent,
  );
  const current = devices.filter(
    (entry) => entry.id !== device.id && Date.parse(entry.lastSeenAt) > cutoff,
  );
  await writeSetting(settingsKeys.devices(userId), [...current, device].slice(-20));
  return !known;
}

/** Recent login attempts (success and failure) for the security settings page. */
export async function getLoginHistory(userId: string): Promise<LoginEvent[]> {
  return readSetting(settingsKeys.loginHistory(userId), loginHistorySchema, []);
}

export async function recordLoginEvent(userId: string, event: LoginEvent): Promise<void> {
  const current = await getLoginHistory(userId);
  await writeSetting(settingsKeys.loginHistory(userId), [event, ...current].slice(0, 10));
}

/** False when the token's device row was revoked; also refreshes last-seen at
 *  most once an hour so normal page loads stay cheap. */
export async function verifyDevice(userId: string, deviceId: string): Promise<boolean> {
  const devices = await listDevices(userId);
  const match = devices.find((entry) => entry.id === deviceId);
  if (!match) return false;
  if (Date.now() - Date.parse(match.lastSeenAt) > 3_600_000) {
    match.lastSeenAt = new Date().toISOString();
    await writeSetting(settingsKeys.devices(userId), devices);
  }
  return true;
}

export async function removeDevice(userId: string, deviceId: string): Promise<void> {
  const devices = (await listDevices(userId)).filter((entry) => entry.id !== deviceId);
  await writeSetting(settingsKeys.devices(userId), devices);
}

export async function removeOtherDevices(userId: string, keepId?: string): Promise<void> {
  const devices = (await listDevices(userId)).filter((entry) => entry.id === keepId);
  await writeSetting(settingsKeys.devices(userId), devices);
}
