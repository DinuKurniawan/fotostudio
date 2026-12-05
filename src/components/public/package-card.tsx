import Link from "next/link";
import { Check } from "./icons";
import { PromoCountdown } from "./promo-countdown";
import { TogglePackageButton } from "./booking-selection";
import {
  formatCetak,
  formatDurasi,
  formatRupiah,
  sortedFacilities,
  type Package,
} from "@/lib/packages";

export function PackageCard({ pkg }: { pkg: Package }) {
  const popular = pkg.populer;
  const promo = pkg.hargaCoret !== null;

  return (
    <article
      className={`relative flex w-full flex-col bg-white p-7 transition-[transform,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-(--pub-copper-500) ${
        popular ? "border-[1.5px] border-(--pub-copper-500)" : "border border-(--pub-sand-200)"
      }`}
    >
      {popular || promo ? (
        <p className="absolute -top-3 left-7 flex gap-2">
          {popular ? (
            <span className="rounded-[2px] bg-(--pub-copper-600) px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] text-white">
              Terlaris
            </span>
          ) : null}
          {promo ? (
            <span className="rounded-[2px] bg-(--pub-ink-900) px-2.5 py-1 text-[11px] uppercase tracking-[0.1em] text-white">
              Promo
            </span>
          ) : null}
        </p>
      ) : null}

      <h3 className="font-display text-2xl text-(--pub-text-on-light)">{pkg.nama}</h3>

      <p className="mt-4 flex flex-wrap items-baseline gap-2">
        <span className="font-display text-[32px] leading-none text-(--pub-text-on-light)">
          {formatRupiah(pkg.harga)}
        </span>
        {promo && pkg.hargaCoret !== null ? (
          <s className="text-sm text-(--pub-text-on-light-muted)">
            <span className="sr-only">Harga normal </span>
            {formatRupiah(pkg.hargaCoret)}
          </s>
        ) : null}
      </p>

      {promo && pkg.promoBerakhir ? (
        <div className="mt-2">
          <PromoCountdown until={pkg.promoBerakhir} />
        </div>
      ) : null}

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-3 border-y border-(--pub-sand-200) py-5 text-[13px]">
        <div>
          <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            Durasi
          </dt>
          <dd className="mt-0.5 text-(--pub-text-on-light)">{formatDurasi(pkg.durasiMenit)}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            File edit
          </dt>
          <dd className="mt-0.5 tabular-nums text-(--pub-text-on-light)">
            {pkg.fotoEdit > 0 ? `${pkg.fotoEdit} foto` : "File mentah"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            Cetak
          </dt>
          <dd className="mt-0.5 text-(--pub-text-on-light)">{formatCetak(pkg.cetak)}</dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            Kostum
          </dt>
          <dd className="mt-0.5 tabular-nums text-(--pub-text-on-light)">
            {pkg.kostum > 0 ? `${pkg.kostum} outfit` : "—"}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            Maks. orang
          </dt>
          <dd className="mt-0.5 tabular-nums text-(--pub-text-on-light)">{pkg.maxOrang} orang</dd>
        </div>
      </dl>

      <ul className="mt-5 flex flex-1 flex-col gap-2.5 text-sm leading-[1.5] text-(--pub-text-on-light-muted)">
        {sortedFacilities(pkg.fasilitas).map((facility) => (
          <li key={facility.label} className="flex gap-2.5">
            {facility.ada ? (
              <Check className="mt-0.5 size-4 shrink-0 text-(--pub-copper-600)" />
            ) : (
              <span aria-hidden="true" className="mt-0.5 w-4 shrink-0 text-center">
                —
              </span>
            )}
            <span>
              {facility.label}
              {facility.ada ? null : <span className="text-xs"> — tidak termasuk</span>}
            </span>
          </li>
        ))}
      </ul>

      <Link
        href={`/booking?paket=${pkg.id}`}
        className={`mt-7 inline-flex h-12 items-center justify-center rounded-[2px] text-[11px] font-medium uppercase tracking-[0.12em] transition-colors ${
          popular
            ? "bg-(--pub-copper-600) text-white hover:bg-(--pub-copper-700)"
            : "border border-(--pub-ink-900) text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
        }`}
      >
        Pilih Paket
        <span className="sr-only"> {pkg.nama}</span>
      </Link>
      <TogglePackageButton pkg={{ id: pkg.id, nama: pkg.nama, harga: pkg.harga }} />
    </article>
  );
}
