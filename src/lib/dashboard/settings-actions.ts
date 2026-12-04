"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser, createSession, getSessionId } from "@/lib/auth/session";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/policy";
import {
  notificationPreferencesSchema,
  paymentSettingsSchema,
  bookingSettingsSchema,
  seoSettingsSchema,
  type BookingSettings,
  type NotificationPreferences,
  type PaymentSettings,
  type SeoSettings,
} from "@/lib/settings";
import {
  bumpSessionEpoch,
  getIntegrationSettings,
  getSecuritySettings,
  removeDevice,
  removeOtherDevices,
  saveBookingSettings,
  saveIntegrationSettings,
  saveNotificationPreferences,
  savePaymentSettings,
  saveSecuritySettings,
  saveSeoSettings,
} from "@/lib/settings-store";
import {
  generateRecoveryCodes,
  generateTotpSecret,
  hashRecoveryCode,
  totpUri,
  verifyTotp,
} from "@/lib/auth/totp";
import { seal, unseal } from "@/lib/auth/seal";
import { siteConfig } from "@/lib/site-config";

async function requireOwner() {
  const user = await requireUser();
  if (user.role !== "OWNER") throw new Error("Tidak punya akses");
  return user;
}

async function requireSeoEditor() {
  const user = await requireUser();
  if (user.role !== "OWNER" && user.role !== "EDITOR") throw new Error("Tidak punya akses");
  return user;
}

async function writeLog(
  actor: { id: string; name: string },
  aksi: string,
  entitas: string,
  entitasId: string,
) {
  await prisma.activityLog.create({
    data: { actorId: actor.id, actorNama: actor.name, aksi, entitas, entitasId },
  });
}

function assertParsed<T>(
  schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false; error: { issues: { message: string }[] } } },
  value: unknown,
): T {
  const parsed = schema.safeParse(value);
  if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Data pengaturan tidak valid");
  return parsed.data;
}

export async function savePaymentSettingsAction(formData: FormData) {
  const user = await requireOwner();
  const dpPercent = Number(formData.get("dpPercent"));
  const dueDays = Number(formData.get("dueDays"));
  const revenueTarget = Number(formData.get("revenueTarget"));
  const data = assertParsed<PaymentSettings>(paymentSettingsSchema, {
    dpPercent: Number.isFinite(dpPercent) ? dpPercent : Number.NaN,
    dueDays: Number.isFinite(dueDays) ? dueDays : Number.NaN,
    revenueTarget: Number.isFinite(revenueTarget) ? revenueTarget : Number.NaN,
    bankName: formData.get("bankName"),
    accountNumber: formData.get("accountNumber"),
    accountHolder: formData.get("accountHolder"),
    instructions: formData.get("instructions"),
  });
  await savePaymentSettings(data);
  await writeLog(user, "Perbarui pengaturan pembayaran", "SiteSetting", "settings.payment");
  updateTag("public-content");
  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/payments");
  revalidatePath("/booking");
  revalidatePath("/", "layout");
}

export async function saveBookingSettingsAction(formData: FormData) {
  const user = await requireOwner();
  const int = (name: string) => {
    const value = Number(formData.get(name));
    return Number.isFinite(value) ? value : Number.NaN;
  };
  const data = assertParsed<BookingSettings>(bookingSettingsSchema, {
    openHour: int("openHour"),
    closeHour: int("closeHour"),
    slotStepMinutes: int("slotStepMinutes"),
    maxPeople: int("maxPeople"),
    holdMinutes: int("holdMinutes"),
    closedWeekdays: formData.getAll("closedWeekdays").map((value) => Number(value)),
  });
  await saveBookingSettings(data);
  await writeLog(user, "Perbarui preferensi booking", "SiteSetting", "settings.booking");
  updateTag("public-content");
  revalidatePath("/dashboard/settings");
  revalidatePath("/booking");
  revalidatePath("/dashboard/bookings");
  revalidatePath("/studio");
}

export async function saveNotificationPreferencesAction(formData: FormData) {
  const user = await requireUser();
  const data = assertParsed<NotificationPreferences>(notificationPreferencesSchema, {
    messages: formData.get("messages") === "on",
    bookings: formData.get("bookings") === "on",
    payments: formData.get("payments") === "on",
  });
  await saveNotificationPreferences(user.id, data);
  revalidatePath("/dashboard", "layout");
  revalidatePath("/dashboard/settings");
}

export async function saveIntegrationSettingsAction(formData: FormData) {
  const user = await requireOwner();
  const current = await getIntegrationSettings();
  const calendarEnabled = formData.get("calendarEnabled") === "on";
  const calendarToken =
    current.calendarToken ||
    (calendarEnabled ? randomBytes(24).toString("hex") : "");
  await saveIntegrationSettings({ calendarToken, calendarEnabled });
  await writeLog(user, "Perbarui pengaturan integrasi", "SiteSetting", "settings.integration");
  revalidatePath("/dashboard/settings");
}

export async function regenerateCalendarTokenAction() {
  const user = await requireOwner();
  const calendarToken = randomBytes(24).toString("hex");
  await saveIntegrationSettings({ calendarToken, calendarEnabled: true });
  await writeLog(user, "Buat ulang tautan kalender", "SiteSetting", "settings.integration");
  revalidatePath("/dashboard/settings");
}

export async function saveSeoSettingsAction(formData: FormData) {
  const user = await requireSeoEditor();
  const data = assertParsed<SeoSettings>(seoSettingsSchema, {
    defaultTitle: formData.get("defaultTitle"),
    defaultDescription: formData.get("defaultDescription"),
    keywords: formData.get("keywords"),
    measurementId: formData.get("measurementId"),
  });
  await saveSeoSettings(data);
  await writeLog(user, "Perbarui pengaturan SEO", "SiteSetting", "settings.seo");
  updateTag("public-content");
  revalidatePath("/dashboard/settings");
  revalidatePath("/", "layout");
}

export async function changePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("currentPassword") ?? "");
  const next = String(formData.get("newPassword") ?? "");
  const confirmation = String(formData.get("confirmPassword") ?? "");

  if (!current || !next || !confirmation) throw new Error("Lengkapi semua kolom kata sandi");
  if (next.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`Kata sandi baru minimal ${PASSWORD_MIN_LENGTH} karakter`);
  }
  if (next.length > 200) throw new Error("Kata sandi baru terlalu panjang");
  if (next !== confirmation) throw new Error("Konfirmasi kata sandi tidak cocok");

  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record) throw new Error("Akun tidak ditemukan");
  if (!(await verifyPassword(current, record.passwordHash))) {
    throw new Error("Kata sandi saat ini salah");
  }
  if (await verifyPassword(next, record.passwordHash)) {
    throw new Error("Kata sandi baru harus berbeda dari kata sandi saat ini");
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(next) },
  });
  await writeLog(user, "Ubah kata sandi", "User", user.id);
  const sid = await getSessionId();
  await removeOtherDevices(user.id, sid ?? undefined);
  const epoch = await bumpSessionEpoch(user.id);
  await createSession(user.id, user.role, epoch, sid ? { sid } : {});
  revalidatePath("/dashboard/settings");
}

export async function revokeOtherSessionsAction() {
  const user = await requireUser();
  await writeLog(user, "Cabut sesi perangkat lain", "User", user.id);
  const sid = await getSessionId();
  await removeOtherDevices(user.id, sid ?? undefined);
  const epoch = await bumpSessionEpoch(user.id);
  await createSession(user.id, user.role, epoch, sid ? { sid } : {});
  revalidatePath("/dashboard/settings");
}

/** Removes one device row; its token stops validating on the next request. */
export async function revokeDeviceAction(deviceId: string) {
  const user = await requireUser();
  const current = await getSessionId();
  if (deviceId === current) throw new Error("Gunakan keluar untuk sesi ini");
  await removeDevice(user.id, deviceId);
  await writeLog(user, "Cabut sesi satu perangkat", "User", user.id);
  revalidatePath("/dashboard/settings");
}

export async function beginTotpSetupAction(): Promise<{ secret: string; uri: string }> {
  const user = await requireUser();
  const current = await getSecuritySettings(user.id);
  if (current.totpEnabledAt) throw new Error("2FA sudah aktif");

  const secret = generateTotpSecret();
  await saveSecuritySettings(user.id, {
    ...current,
    totpSecret: seal(secret),
    totpEnabledAt: "",
    recoveryHashes: [],
  });
  return { secret, uri: totpUri(secret, user.email, siteConfig.name) };
}

/** Returns the recovery codes once; only their hashes are stored. */
export async function confirmTotpAction(formData: FormData): Promise<string[]> {
  const user = await requireUser();
  const code = String(formData.get("otp") ?? "");
  const current = await getSecuritySettings(user.id);
  if (current.totpEnabledAt) throw new Error("2FA sudah aktif");
  const secret = unseal(current.totpSecret);
  if (!secret) throw new Error("Mulai ulang pengaturan 2FA");
  if (!verifyTotp(secret, code)) throw new Error("Kode salah atau kedaluwarsa. Coba lagi.");

  const codes = generateRecoveryCodes();
  await saveSecuritySettings(user.id, {
    totpSecret: current.totpSecret,
    totpEnabledAt: new Date().toISOString(),
    recoveryHashes: codes.map(hashRecoveryCode),
  });
  await writeLog(user, "Aktifkan 2FA", "User", user.id);
  revalidatePath("/dashboard/settings");
  return codes;
}

/** Abandons a pending enrolment without touching an active 2FA setup. */
export async function cancelTotpSetupAction(): Promise<void> {
  const user = await requireUser();
  const current = await getSecuritySettings(user.id);
  if (current.totpEnabledAt) return;
  await saveSecuritySettings(user.id, {
    totpSecret: "",
    totpEnabledAt: "",
    recoveryHashes: [],
  });
  revalidatePath("/dashboard/settings");
}

export async function disableTotpAction(formData: FormData) {
  const user = await requireUser();
  const password = String(formData.get("currentPassword") ?? "");
  const record = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });
  if (!record || !(await verifyPassword(password, record.passwordHash))) {
    throw new Error("Kata sandi saat ini salah");
  }
  await saveSecuritySettings(user.id, {
    totpSecret: "",
    totpEnabledAt: "",
    recoveryHashes: [],
  });
  await writeLog(user, "Nonaktifkan 2FA", "User", user.id);
  revalidatePath("/dashboard/settings");
}
