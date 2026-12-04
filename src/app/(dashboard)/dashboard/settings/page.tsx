import Link from "next/link";
import { cookies, headers } from "next/headers";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { requireScope, listUsers } from "@/lib/dashboard/queries";
import { THEME_COOKIE } from "@/lib/dashboard/theme";
import { siteConfig } from "@/lib/site-config";
import {
  canUseSettingsSection,
  SETTINGS_SECTIONS,
  settingsSectionFor,
} from "@/lib/settings";
import {
  getBookingSettings,
  getIntegrationSettings,
  getLoginHistory,
  getNotificationPreferences,
  getPaymentSettings,
  getManageSeoSettings,
  getSecuritySettings,
  listDevices,
} from "@/lib/settings-store";
import { getSessionId } from "@/lib/auth/session";
import { getManageSiteProfile } from "@/lib/content-store";
import { SiteManager } from "../manage/kontak/site-manager";
import { PaymentForm } from "./payment-form";
import { BookingForm } from "./booking-form";
import { NotificationsForm } from "./notifications-form";
import { IntegrationSection } from "./integration-section";
import { SeoForm } from "./seo-form";
import { SecuritySection } from "./security-section";
import { ThemePicker } from "./theme-picker";
import { UserManager } from "./users";

export const instant = false;

export const metadata = {
  title: "Pengaturan — Lenscraft",
  robots: { index: false, follow: false },
};

type Search = { seksi?: string };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const current = await requireScope("settings");
  const requested = (await searchParams).seksi;
  const active = settingsSectionFor(current.role, requested);
  const section = SETTINGS_SECTIONS.find((item) => item.id === active);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Pengaturan"
        description="Kelola akun tim, pembayaran, integrasi, dan preferensi akunmu."
      />

      <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav aria-label="Seksi pengaturan" className="-mx-1 lg:mx-0">
          <ul className="flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] lg:flex-col lg:gap-0.5 lg:px-0 [&::-webkit-scrollbar]:hidden">
            {SETTINGS_SECTIONS.map((item) => {
              if (!canUseSettingsSection(current.role, item.id)) return null;
              const isActive = item.id === active;
              return (
                <li key={item.id} className="shrink-0 lg:shrink">
                  <Link
                    href={`/dashboard/settings?seksi=${item.id}`}
                    aria-current={isActive ? "page" : undefined}
                    className={`inline-flex h-10 items-center whitespace-nowrap rounded-(--dash-radius-pill) px-4 text-[13px] font-medium transition-colors lg:w-full ${
                      isActive
                        ? "bg-(--dash-ink) text-(--dash-surface)"
                        : "text-(--dash-text-secondary) hover:bg-(--dash-surface-muted)"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {active === "profil" ? (
          <div className="flex flex-col gap-4">
            <div>
              <h2 className="text-[18px] font-semibold text-(--dash-ink)">Profil bisnis</h2>
              <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
                {section?.description}
              </p>
            </div>
            <SiteManager
              initial={await getManageSiteProfile()}
              canEdit={current.role === "OWNER" || current.role === "EDITOR"}
            />
          </div>
        ) : (
          <Card title={section?.label} subtitle={section?.description}>
            {active === "pengguna" ? await usersSection(current.id) : null}
            {active === "pembayaran" ? await paymentSection() : null}
            {active === "booking" ? await bookingSection() : null}
            {active === "notifikasi" ? await notificationsSection(current.id) : null}
            {active === "integrasi" ? await integrationSection() : null}
            {active === "seo" ? await seoSection() : null}
            {active === "keamanan" ? await securitySection(current.id) : null}
            {active === "tampilan" ? await appearanceSection() : null}
          </Card>
        )}
      </div>
    </div>
  );
}

async function usersSection(currentId: string) {
  const users = await listUsers();
  return (
    <UserManager
      currentId={currentId}
      users={users.map((user) => ({
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      }))}
    />
  );
}

async function paymentSection() {
  return <PaymentForm initial={await getPaymentSettings()} />;
}

async function bookingSection() {
  return <BookingForm initial={await getBookingSettings()} />;
}

async function securitySection(userId: string) {
  const [security, devices, currentSid, headerList, loginHistory] = await Promise.all([
    getSecuritySettings(userId),
    listDevices(userId),
    getSessionId(),
    headers(),
    getLoginHistory(userId),
  ]);
  return (
    <SecuritySection
      totpEnabled={Boolean(security.totpEnabledAt)}
      recoveryLeft={security.recoveryHashes.length}
      currentSid={currentSid}
      currentUserAgent={headerList.get("user-agent") ?? ""}
      devices={devices}
      loginHistory={loginHistory}
    />
  );
}

async function notificationsSection(userId: string) {
  return <NotificationsForm initial={await getNotificationPreferences(userId)} />;
}

async function integrationSection() {
  const settings = await getIntegrationSettings();
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? (process.env.NODE_ENV === "production" ? "https" : "http");
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ?? (host ? `${proto}://${host}` : siteConfig.url);
  const feedUrl =
    settings.calendarEnabled && settings.calendarToken
      ? `${base.replace(/\/$/, "")}/api/calendar/feed?token=${settings.calendarToken}`
      : null;

  return (
    <IntegrationSection
      initial={settings}
      feedUrl={feedUrl}
      whatsapp={siteConfig.whatsapp}
      whatsappDisplay={siteConfig.whatsappDisplay}
    />
  );
}

async function seoSection() {
  return <SeoForm initial={await getManageSeoSettings()} />;
}

async function appearanceSection() {
  const stored = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = stored === "dark" ? "dark" : "light";
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h3 className="text-[16px] font-semibold text-(--dash-ink)">Tema dashboard</h3>
        <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
          Tersimpan di perangkat ini. Tema publik tidak terpengaruh.
        </p>
        <ThemePicker initial={theme} />
      </section>
      <section className="border-t border-(--dash-border) pt-6">
        <h3 className="text-[16px] font-semibold text-(--dash-ink)">Format data</h3>
        <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
          Dashboard memakai Rupiah dan tanggal Indonesia (WIB) secara seragam.
        </p>
        <p className="mt-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[12px] leading-5 text-(--dash-text-tertiary)">
          Pilihan mata uang dan format tanggal global belum tersedia. Fitur ini menyentuh
          seluruh halaman dashboard dan menunggu pekerjaan lanjutan.
        </p>
      </section>
    </div>
  );
}
