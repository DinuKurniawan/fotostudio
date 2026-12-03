import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/session";
import { getAlertCounts } from "@/lib/dashboard/queries";
import { THEME_COOKIE } from "@/lib/dashboard/theme";
import { DashboardShell } from "@/components/dashboard/shell";

export const metadata: Metadata = {
  title: "Dashboard — Lenscraft",
  robots: { index: false, follow: false },
};

/** The session read is request-scoped, so it lives behind Suspense (the shell
 *  still prerenders) — see next/dist/docs/…/authentication-with-cache-components.md */
/** The dashboard layout sits in a route group, so its own URL segment is `/`
 *  (the `/dashboard` segment comes from the child folder). Typing children
 *  explicitly avoids the group's layout route colliding with the root layout. */
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const stored = (await cookies()).get(THEME_COOKIE)?.value;
  const theme = stored === "dark" ? "dark" : "light";

  return (
    <>
      {/* Set the theme before the shell paints so a saved dark preference never flashes light. */}
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.dataset.theme=${JSON.stringify(theme)}` }} />
      <Suspense fallback={<ShellFallback />}>
        <AuthShell theme={theme}>{children}</AuthShell>
      </Suspense>
    </>
  );
}

async function AuthShell({ theme, children }: { theme: "light" | "dark"; children: React.ReactNode }) {
  const user = await requireUser();
  const alerts = await getAlertCounts(user.role, user.id);
  return (
    <DashboardShell
      user={{ name: user.name, email: user.email, role: user.role }}
      initialTheme={theme}
      alerts={alerts}
    >
      {children}
    </DashboardShell>
  );
}

function ShellFallback() {
  return (
    <div className="min-h-dvh bg-(--dash-bg) lg:p-6" aria-hidden="true">
      <div className="mx-auto h-[calc(100dvh-48px)] max-w-[1440px] animate-pulse rounded-none bg-(--dash-surface) lg:rounded-(--dash-radius-shell)" />
    </div>
  );
}
