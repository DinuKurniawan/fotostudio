/** One place that writes the dashboard theme, so every toggle behaves the same. */
export type DashboardTheme = "light" | "dark";

export const THEME_COOKIE = "lc-dashboard-theme";

export function applyDashboardTheme(next: DashboardTheme) {
  document.documentElement.dataset.theme = next;
  document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new CustomEvent("lc-theme-change", { detail: next }));
}
