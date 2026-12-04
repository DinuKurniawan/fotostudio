"use client";

import Link from "next/link";

export default function AuthError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-dvh place-items-center bg-(--dash-bg) p-6">
      <div className="w-full max-w-[420px] rounded-(--dash-radius-shell) bg-(--dash-surface) p-8 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-(--dash-brand-700)">
          Dashboard internal
        </p>
        <h1 className="mt-3 text-[24px] font-semibold leading-tight text-(--dash-ink)">
          Halaman gagal dimuat
        </h1>
        <p className="mt-2 text-[13px] leading-6 text-(--dash-text-secondary)">
          Ada gangguan sementara. Coba muat ulang; jika tetap gagal, hubungi owner studio.
        </p>
        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center rounded-(--dash-radius-btn) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dash-ink)"
          >
            Coba lagi
          </button>
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-(--dash-radius-btn) text-[13px] text-(--dash-text-secondary) underline underline-offset-4 hover:text-(--dash-ink)"
          >
            Kembali ke situs
          </Link>
        </div>
      </div>
    </main>
  );
}
