# Lenscraft Photography — Logo Guidelines

Panduan ringkas untuk pemakaian logo. Aset ada di `public/brand/lenscraft/`.

## 1. Logo

- **Ide**: sudut crop yang sekaligus huruf **L**, dengan satu titik fokus tembaga — membingkai momen tanpa menggambar kamera.
- **Versi**: horizontal (utama) · stacked · symbol-only · wordmark-only · icon (tile).
- **File**:
  - `lenscraft-horizontal.svg` — lockup utama
  - `lenscraft-stacked.svg` — ruang sempit / signage
  - `lenscraft-symbol.svg` — watermark, sosial, merchandise
  - `lenscraft-symbol-small.svg` — 16–24 px
  - `lenscraft-wordmark.svg` — tanpa simbol
  - `lenscraft-icon.svg` — tile gelap + huruf putih + titik tembaga
  - `lenscraft-*-reversed.svg` — untuk latar gelap
  - `variants/` — hitam, putih, mono tembaga, square, favicon, app icon
  - `web/` — favicon.ico, PNG icon set, webmanifest
  - `og-image.png` / `og-image.svg` — kartu 1200×630 untuk Open Graph/Twitter (dipasang di `src/app/layout.tsx`)

Huruf sudah di-outline (bukan `<text>`); jangan mengetik ulang wordmark.

Navbar, footer, dashboard, dan login memakai komponen inline `src/components/brand-mark.tsx`: bracket `currentColor` (ikut tema), titik konfigurasi — `#D3A883` di public, `--dash-brand-500` di dashboard. Wordmark tetap teks live agar sub-label terbaca di ukuran kecil. Favicon situs: `src/app/favicon.ico` (disalin dari `web/favicon.ico`).

## 2. Clear space

Zona kosong minimal **1× diameter titik tembaga** di semua sisi. Unit mengikuti skala logo, bukan jarak tetap.

## 3. Ukuran minimum

| Versi | Layar | Cetak |
| --- | --- | --- |
| Horizontal | 160 px lebar | 35 mm |
| Stacked | 120 px lebar | 28 mm |
| Symbol | 16 px (pakai `-symbol-small`) | 6 mm |
| Wordmark | 140 px lebar | 30 mm |

## 4. Warna

| Nama | HEX | RGB | CMYK (approx.) |
| --- | --- | --- | --- |
| Ink | `#0E0D0C` | 14 13 12 | 0 0 0 96 |
| Copper | `#B8855C` | 184 133 92 | 0 28 50 28 |
| Sand | `#F5F2EE` | 245 242 238 | 0 2 3 4 |
| Paper | `#FBFAF8` | 251 250 248 | 0 1 1 3 |

CMYK adalah pendekatan; minta proof dari printer untuk produksi. Pantone belum ditetapkan.

**Pasangan yang disetujui**: full colour di atas Paper/Sand · reversed (putih + titik `#D3A883`) di atas Ink · hitam di atas putih · putih di atas foto dengan area tenang.

## 5. Tipografi

- Wordmark: **Cormorant Garamond 500**, tracking `0.20em` (sudah di-outline).
- Sub-label: **Inter 500**, uppercase, tracking `0.30em`.
- Lisensi: keduanya SIL Open Font License; boleh dipakai di logo. Jangan ganti font tanpa revisi outline.

## 6. Jangan

Jangan regangkan, miringkan, ubah warna di luar palet, tambah bayangan/gradient/outline, ubah susunan lockup, atau menaruh logo di atas foto ramai tanpa area tenang. Jangan potong simbol atau mengubah rasio titik terhadap huruf L.

## 7. Web icon

Aset web ada di `public/brand/lenscraft/web/`, dipasang lewat konvensi Next:

- `src/app/favicon.ico` → `<link rel="icon" href="/favicon.ico" sizes="any">`
- `src/app/apple-icon.png` → `<link rel="apple-touch-icon">`
- `src/app/manifest.ts` → `/manifest.webmanifest` (192, 512, maskable 512)
- `src/app/layout.tsx` → `viewport.themeColor` `#0E0D0C`

Jangan menambah `<link>` manual untuk keempatnya; Next menyuntikkannya otomatis. `web/site.webmanifest` hanya salinan statis untuk keperluan non-Next.

## 8. Kontak

Pertanyaan pemakaian: pemilik studio. Master: `public/brand/lenscraft/`. Presentasi: `docs/Design/logo-board/`.
