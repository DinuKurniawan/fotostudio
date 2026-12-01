import Link from "next/link";
import { IconSearch } from "@/components/dashboard/icons";
import { EmptyState } from "@/components/dashboard/ui";

export default function DashboardNotFound() {
  return (
    <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) py-6">
      <p className="text-center text-[12px] font-medium uppercase tracking-[0.14em] text-(--dash-text-tertiary)">
        404
      </p>
      <EmptyState
        icon={<IconSearch size={32} />}
        title="Halaman tidak ditemukan"
        description="Alamat ini tidak ada, atau datanya sudah dihapus. Kembali ke ringkasan untuk melanjutkan."
        action={
          <Link
            href="/dashboard"
            className="dash-focus inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
          >
            Kembali ke Overview
          </Link>
        }
      />
    </div>
  );
}
