/** Re-mounted on every dashboard navigation (next/dist/docs template.md), so the
 *  enter animation plays once per page without touching each route. */
export default function DashboardTemplate({ children }: { children: React.ReactNode }) {
  return <div className="dash-page-enter">{children}</div>;
}
