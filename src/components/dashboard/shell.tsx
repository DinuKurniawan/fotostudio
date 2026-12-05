"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { UserRole } from "@/generated/prisma/enums";
import { LenscraftMark } from "@/components/brand-mark";
import { ROLE_LABEL } from "@/lib/dashboard/format";
import { applyDashboardTheme } from "@/lib/dashboard/theme";
import {
  IconBell,
  IconCalendar,
  IconChart,
  IconChevronDown,
  IconClose,
  IconFile,
  IconGrid,
  IconInfo,
  IconLayers,
  IconList,
  IconLogout,
  IconMail,
  IconMenu,
  IconMoon,
  IconSearch,
  IconSettings,
  IconSun,
  IconUsers,
} from "./icons";
import { ToastHost } from "./overlay";

type NavItem = { href: string; label: string; icon: ReactNode };

const PRIMARY: NavItem[] = [
  { href: "/dashboard", label: "Overview", icon: <IconGrid /> },
  { href: "/dashboard/bookings", label: "Bookings", icon: <IconList /> },
  { href: "/dashboard/calendar", label: "Calendar", icon: <IconCalendar /> },
  { href: "/dashboard/clients", label: "Klien", icon: <IconUsers /> },
  { href: "/dashboard/inbox", label: "Inbox", icon: <IconMail /> },
  { href: "/dashboard/manage", label: "Manage", icon: <IconLayers /> },
  { href: "/dashboard/payments", label: "Pembayaran", icon: <IconFile /> },
  { href: "/dashboard/reports", label: "Reports", icon: <IconChart /> },
  { href: "/dashboard/notifications", label: "Notifikasi", icon: <IconBell /> },
];

const SCOPES: Record<string, string> = {
  "/dashboard": "overview",
  "/dashboard/bookings": "bookings",
  "/dashboard/calendar": "calendar",
  "/dashboard/clients": "clients",
  "/dashboard/inbox": "inbox",
  "/dashboard/manage": "manage",
  "/dashboard/payments": "payments",
  "/dashboard/reports": "reports",
  "/dashboard/notifications": "inbox",
  "/dashboard/settings": "settings",
};

const ALLOWED: Record<UserRole, string[]> = {
  OWNER: ["overview", "bookings", "calendar", "clients", "inbox", "manage", "payments", "reports", "settings"],
  STAFF: ["overview", "bookings", "calendar", "clients", "inbox", "manage", "payments", "settings"],
  EDITOR: ["overview", "manage", "settings"],
};

function scopeOf(href: string) {
  return SCOPES[href] ?? "overview";
}

function isActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type ShellUser = { name: string; email: string; role: UserRole };
export type ShellAlerts = { messages: number; bookings: number; payments: number };

export function DashboardShell({
  user,
  initialTheme,
  alerts,
  children,
}: {
  user: ShellUser;
  initialTheme: "light" | "dark";
  alerts: ShellAlerts;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const [theme, setTheme] = useState<"light" | "dark">(initialTheme);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const bellRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const alertCount = alerts.messages + alerts.bookings + alerts.payments;

  useEffect(() => {
    if (!bell && !menu) return;
    function onPointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (bell && !bellRef.current?.contains(target)) setBell(false);
      if (menu && !menuRef.current?.contains(target)) setMenu(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setBell(false);
        setMenu(false);
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [bell, menu]);

  useEffect(() => {
    function onThemeChange(event: Event) {
      const next = (event as CustomEvent<string>).detail;
      if (next === "light" || next === "dark") setTheme(next);
    }
    window.addEventListener("lc-theme-change", onThemeChange);
    return () => window.removeEventListener("lc-theme-change", onThemeChange);
  }, []);

  function toggleTheme() {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyDashboardTheme(next);
  }

  const allowed = ALLOWED[user.role];
  const nav = PRIMARY.filter((item) => allowed.includes(scopeOf(item.href)));
  const canSettings = allowed.includes("settings");

  return (
    <div data-dash className="min-h-dvh bg-(--dash-bg) lg:p-6">
      <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col rounded-none bg-(--dash-surface) p-4 sm:p-6 lg:min-h-[calc(100dvh-48px)] lg:overflow-clip lg:rounded-(--dash-radius-shell)">
        <a href="#dash-main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[70] focus:rounded-(--dash-radius-pill) focus:bg-(--dash-ink) focus:px-4 focus:py-2 focus:text-white">
          Lewati ke konten utama
        </a>

        {/* Topbar — three capsules (DESIGN-DASHBOARD.md §3.1) */}
        <header className="sticky top-0 z-20 flex items-center gap-2 bg-(--dash-surface) pb-5 sm:gap-3 lg:-mt-6 lg:pt-6 lg:top-6">
          <Link
            href="/dashboard"
            className="flex h-14 shrink-0 items-center gap-2.5 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 sm:px-5"
          >
            <LenscraftMark
              className="size-[18px] shrink-0 text-(--dash-ink)"
              dot="var(--dash-brand-500)"
            />
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-(--dash-ink)">Lenscraft</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden h-14 min-w-0 flex-1 items-center gap-1 overflow-x-auto rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-1.5 lg:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-10 shrink-0 items-center rounded-(--dash-radius-pill) px-5 text-[14px] font-medium transition-colors ${
                    active ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-text-secondary) hover:bg-(--dash-surface)"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="ml-auto flex h-14 shrink-0 items-center gap-1 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-1.5">
            <Link
              href="/dashboard/search"
              aria-label="Cari booking, klien, invoice, atau pesan"
              className="grid size-10 place-items-center rounded-full text-(--dash-text-secondary) hover:bg-(--dash-surface) hover:text-(--dash-ink)"
            >
              <IconSearch />
            </Link>
            {allowed.includes("inbox") ? (
              <div className="relative" ref={bellRef}>
                <button
                  type="button"
                  onClick={() => setBell((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={bell}
                  aria-label={alertCount > 0 ? `Notifikasi, ${alertCount} item baru` : "Notifikasi"}
                  className="relative grid size-10 place-items-center rounded-full text-(--dash-text-secondary) hover:bg-(--dash-surface) hover:text-(--dash-ink)"
                >
                  <IconBell />
                  {alertCount > 0 ? (
                    <span aria-hidden="true" className="absolute right-2 top-2 size-2 rounded-full bg-(--dash-brand-500)" />
                  ) : null}
                </button>
                {bell ? (
                  <div role="menu" className="dash-pop fixed right-4 top-24 z-[40] w-64 rounded-(--dash-radius-inner) bg-(--dash-surface) p-2 shadow-(--dash-shadow-pop) sm:absolute sm:right-0 sm:top-[calc(100%+8px)]">
                    {alertCount === 0 ? (
                      <p className="px-3 py-2 text-[13px] text-(--dash-text-secondary)">Tidak ada notifikasi baru.</p>
                    ) : (
                      <ul className="flex flex-col">
                        {[
                          { label: "Pesan baru", count: alerts.messages, href: "/dashboard/inbox" },
                          { label: "Booking menunggu konfirmasi", count: alerts.bookings, href: "/dashboard/bookings" },
                          { label: "Pembayaran 24 jam terakhir", count: alerts.payments, href: "/dashboard/payments" },
                        ]
                          .filter((item) => item.count > 0)
                          .map((item) => (
                            <li key={item.href}>
                              <Link
                                role="menuitem"
                                href={item.href}
                                onClick={() => setBell(false)}
                                className="flex min-h-10 items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-[13px] text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                              >
                                {item.label}
                                <span className="tabular rounded-(--dash-radius-pill) bg-(--dash-brand-50) px-2 text-[12px] font-medium text-(--dash-brand-700)">
                                  {item.count}
                                </span>
                              </Link>
                            </li>
                          ))}
                      </ul>
                    )}
                    <Link
                      role="menuitem"
                      href="/dashboard/notifications"
                      onClick={() => setBell(false)}
                      className="mt-1 flex min-h-10 items-center justify-center rounded-[10px] border-t border-(--dash-border) px-3 py-2 text-[13px] font-medium text-(--dash-brand-700) hover:bg-(--dash-surface-muted)"
                    >
                      Lihat semua notifikasi
                    </Link>
                  </div>
                ) : null}
              </div>
            ) : null}
            <button
              type="button"
              aria-label="Mode gelap"
              aria-pressed={theme === "dark"}
              onClick={toggleTheme}
              className="grid size-10 place-items-center rounded-full text-(--dash-text-secondary) hover:bg-(--dash-surface) hover:text-(--dash-ink)"
            >
              {theme === "dark" ? <IconSun /> : <IconMoon />}
            </button>
            <button
              type="button"
              onClick={() => setDrawer(true)}
              aria-label="Buka menu"
              className="grid size-10 place-items-center rounded-full text-(--dash-text-secondary) hover:bg-(--dash-surface) lg:hidden"
            >
              <IconMenu />
            </button>
          </div>

          <div className="relative hidden shrink-0 lg:block" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenu((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={menu}
              className="flex h-14 items-center gap-3 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-1.5 pr-4"
            >
              <span className="grid size-11 place-items-center rounded-full bg-(--dash-brand-500) text-[14px] font-semibold text-white">
                {user.name.slice(0, 1).toUpperCase()}
              </span>
              <span className="min-w-0 text-left">
                <span className="block max-w-[140px] truncate text-[14px] font-medium text-(--dash-ink)">{user.name}</span>
                <span className="block max-w-[140px] truncate text-[12px] text-(--dash-text-secondary)">{user.email}</span>
              </span>
              <IconChevronDown size={16} className="text-(--dash-text-tertiary)" />
            </button>

            {menu ? (
              <div role="menu" className="dash-pop absolute right-0 top-[calc(100%+8px)] z-[40] w-56 rounded-(--dash-radius-inner) bg-(--dash-surface) p-2 shadow-(--dash-shadow-pop)">
                <p className="px-3 py-2 text-[12px] text-(--dash-text-secondary)">{ROLE_LABEL[user.role]}</p>
                {canSettings ? (
                  <Link role="menuitem" href="/dashboard/settings" onClick={() => setMenu(false)} className="flex h-10 items-center rounded-[10px] px-3 text-[14px] text-(--dash-ink) hover:bg-(--dash-surface-muted)">
                    Pengaturan
                  </Link>
                ) : null}
                <form action="/api/auth/logout" method="post">
                  <button role="menuitem" type="submit" className="flex h-10 w-full items-center gap-2 rounded-[10px] px-3 text-[14px] text-(--dash-danger-text) hover:bg-(--dash-danger-bg)">
                    <IconLogout size={18} />
                    Keluar
                  </button>
                </form>
              </div>
            ) : null}
          </div>
        </header>

        <div className="flex flex-1 gap-5">
          {/* Icon rail — §3.1 */}
          <nav aria-label="Navigasi samping" className="hidden w-14 shrink-0 flex-col items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) py-2 lg:sticky lg:top-[124px] lg:flex lg:h-[calc(100dvh-172px)] lg:self-start">
            <div className="flex flex-col gap-1">
              {nav.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className={`grid size-10 place-items-center rounded-full transition-colors ${
                      active ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-text-secondary) hover:bg-(--dash-surface)"
                    }`}
                  >
                    {item.icon}
                  </Link>
                );
              })}
            </div>
            <div className="mt-auto flex flex-col gap-1 border-t border-(--dash-border) pt-2">
              {canSettings ? (
                <Link href="/dashboard/settings" title="Pengaturan" aria-label="Pengaturan" className={`grid size-10 place-items-center rounded-full ${isActive(pathname, "/dashboard/settings") ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-text-secondary) hover:bg-(--dash-surface)"}`}>
                  <IconSettings />
                </Link>
              ) : null}
            </div>
          </nav>

          <main id="dash-main" className="min-w-0 flex-1 pb-24 lg:pb-0">
            {children}
          </main>
        </div>
      </div>

      {/* Mobile drawer */}
      {drawer ? (
        <div className="dash-fade fixed inset-0 z-[50] bg-(--dash-scrim) lg:hidden" onClick={() => setDrawer(false)}>
          <div
            className="dash-slide-right ml-auto flex h-full w-[min(88vw,320px)] flex-col bg-(--dash-surface) p-5"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi"
          >
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-(--dash-ink)">Menu</span>
              <button type="button" onClick={() => setDrawer(false)} aria-label="Tutup menu" className="grid size-10 place-items-center rounded-full hover:bg-(--dash-surface-muted)">
                <IconClose />
              </button>
            </div>
            <nav aria-label="Menu seluler" className="mt-4 flex flex-col gap-1">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawer(false)}
                  className={`flex h-12 items-center gap-3 rounded-(--dash-radius-inner) px-3 text-[15px] ${
                    isActive(pathname, item.href) ? "bg-(--dash-ink) text-(--dash-surface)" : "text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                  }`}
                >
                  {item.icon}
                  {item.label}
                </Link>
              ))}
              {canSettings ? (
                <Link href="/dashboard/settings" onClick={() => setDrawer(false)} className="flex h-12 items-center gap-3 rounded-(--dash-radius-inner) px-3 text-[15px] text-(--dash-ink) hover:bg-(--dash-surface-muted)">
                  <IconSettings />
                  Pengaturan
                </Link>
              ) : null}
            </nav>
            <div className="mt-auto border-t border-(--dash-border) pt-4">
              <p className="text-[14px] font-medium text-(--dash-ink)">{user.name}</p>
              <p className="truncate text-[12px] text-(--dash-text-secondary)">{user.email}</p>
              <form action="/api/auth/logout" method="post" className="mt-3">
                <button
                  type="submit"
                  className="flex h-10 w-full items-center gap-2 rounded-(--dash-radius-inner) px-3 text-[14px] text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                >
                  <IconLogout size={18} />
                  Keluar
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : null}

      {/* Bottom nav — <768 (§3.4) */}
      <nav aria-label="Navigasi bawah" className="fixed inset-x-0 bottom-0 z-[30] flex items-center justify-around border-t border-(--dash-border) bg-(--dash-surface) px-2 py-1.5 lg:hidden">
        {nav.slice(0, 5).map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-w-14 flex-col items-center gap-1 rounded-(--dash-radius-inner) px-2 py-1.5 text-[11px] ${
                active ? "text-(--dash-ink)" : "text-(--dash-text-tertiary)"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        })}
      </nav>

      <ToastHost />
    </div>
  );
}

export function InfoHint({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[12px] text-(--dash-text-tertiary)">
      <IconInfo size={14} />
      {children}
    </span>
  );
}
