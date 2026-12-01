import Link from "next/link";
import {
  facilityLabels,
  formatCetak,
  formatDurasi,
  formatRupiah,
  type Package,
} from "@/lib/packages";

function value(pkg: Package, label: string): boolean {
  return pkg.fasilitas.find((facility) => facility.label === label)?.ada ?? false;
}

/** Desktop: one table with the packages as columns.
 *  Mobile: the same rows as an accordion per package. */
export function PackageCompare({ packages }: { packages: Package[] }) {
  const labels = facilityLabels(packages);
  const rows: { label: string; read: (pkg: Package) => string }[] = [
    { label: "Harga", read: (pkg) => formatRupiah(pkg.harga) },
    { label: "Durasi", read: (pkg) => formatDurasi(pkg.durasiMenit) },
    { label: "File edit", read: (pkg) => (pkg.fotoEdit > 0 ? `${pkg.fotoEdit} foto` : "—") },
    { label: "Cetak", read: (pkg) => formatCetak(pkg.cetak) },
    { label: "Kostum", read: (pkg) => (pkg.kostum > 0 ? `${pkg.kostum} outfit` : "—") },
    { label: "Maks. orang", read: (pkg) => `${pkg.maxOrang} orang` },
  ];

  return (
    <>
      <div className="hidden overflow-hidden rounded-[2px] border border-(--pub-sand-200) md:block">
        <table className="w-full border-collapse bg-white text-sm">
          <caption className="sr-only">
            Perbandingan paket {packages.map((pkg) => pkg.nama).join(", ")}
          </caption>
          <thead>
            <tr className="bg-(--pub-sand-100)">
              <th scope="col" className="w-[28%] px-4 py-4 text-left text-[11px] font-medium uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                Fitur
              </th>
              {packages.map((pkg) => (
                <th
                  key={pkg.id}
                  scope="col"
                  className={`px-4 py-4 text-left align-bottom ${
                    pkg.populer ? "bg-(--pub-copper-50)" : ""
                  }`}
                >
                  <span className="block font-display text-lg font-normal text-(--pub-text-on-light)">
                    {pkg.nama}
                  </span>
                  {pkg.populer ? (
                    <span className="mt-1 inline-block text-[10px] uppercase tracking-[0.1em] text-(--pub-copper-700)">
                      Terlaris
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} className="border-t border-(--pub-sand-200)">
                <th
                  scope="row"
                  className="px-4 py-3 text-left text-[13px] font-normal text-(--pub-text-on-light-muted)"
                >
                  {row.label}
                </th>
                {packages.map((pkg) => (
                  <td
                    key={pkg.id}
                    className={`px-4 py-3 tabular-nums text-(--pub-text-on-light) ${
                      pkg.populer ? "bg-(--pub-copper-50)" : ""
                    }`}
                  >
                    {row.read(pkg)}
                  </td>
                ))}
              </tr>
            ))}
            {labels.map((label) => (
              <tr key={label} className="border-t border-(--pub-sand-200)">
                <th
                  scope="row"
                  className="px-4 py-3 text-left text-[13px] font-normal text-(--pub-text-on-light-muted)"
                >
                  {label}
                </th>
                {packages.map((pkg) => (
                  <td
                    key={pkg.id}
                    className={`px-4 py-3 ${pkg.populer ? "bg-(--pub-copper-50)" : ""}`}
                  >
                    {value(pkg, label) ? (
                      <>
                        <span aria-hidden="true" className="text-(--pub-copper-600)">
                          ✓
                        </span>
                        <span className="sr-only">Termasuk</span>
                      </>
                    ) : (
                      <>
                        <span aria-hidden="true" className="text-(--pub-text-on-light-muted)">
                          —
                        </span>
                        <span className="sr-only">Tidak termasuk</span>
                      </>
                    )}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="border-t border-(--pub-sand-200)">
              <th scope="row" className="px-4 py-4">
                <span className="sr-only">Pilih paket</span>
              </th>
              {packages.map((pkg) => (
                <td key={pkg.id} className={`px-4 py-4 ${pkg.populer ? "bg-(--pub-copper-50)" : ""}`}>
                  <Link
                    href={`/booking?paket=${pkg.id}`}
                    className="inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-4 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
                  >
                    Pilih Paket
                  </Link>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {packages.map((pkg) => (
          <details
            key={pkg.id}
            className="group border border-(--pub-sand-200) bg-white"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span>
                <span className="block font-display text-lg text-(--pub-text-on-light)">
                  {pkg.nama}
                </span>
                <span className="mt-0.5 block text-xs tabular-nums text-(--pub-text-on-light-muted)">
                  {formatRupiah(pkg.harga)} · {formatDurasi(pkg.durasiMenit)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:hidden"
              >
                +
              </span>
              <span
                aria-hidden="true"
                className="hidden shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:block"
              >
                −
              </span>
            </summary>
            <dl className="border-t border-(--pub-sand-200) px-5 py-4 text-sm">
              {rows.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 border-b border-(--pub-sand-200) py-2 last:border-0">
                  <dt className="text-(--pub-text-on-light-muted)">{row.label}</dt>
                  <dd className="text-right text-(--pub-text-on-light)">{row.read(pkg)}</dd>
                </div>
              ))}
              {labels.map((label) => (
                <div key={label} className="flex justify-between gap-4 py-2">
                  <dt className="text-(--pub-text-on-light-muted)">{label}</dt>
                  <dd className="text-(--pub-text-on-light)">
                    {value(pkg, label) ? "Termasuk" : "Tidak termasuk"}
                  </dd>
                </div>
              ))}
              <div className="pt-4">
                <Link
                  href={`/booking?paket=${pkg.id}`}
                  className="inline-flex h-11 w-full items-center justify-center rounded-[2px] border border-(--pub-ink-900) text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900)"
                >
                  Pilih Paket
                </Link>
              </div>
            </dl>
          </details>
        ))}
      </div>
    </>
  );
}
