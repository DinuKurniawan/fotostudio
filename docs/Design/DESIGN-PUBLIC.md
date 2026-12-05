# DESIGN-PUBLIC.md – Design System Halaman Publik

| | |
| --- | --- |
| **Produk** | Website Studio Foto (halaman publik) |
| **Referensi visual** | Gambar 1 – *Lenscraft Photography* |
| **Versi** | 1.0 |
| **Tanggal** | 30 November 2026 |
| **Dokumen terkait** | `DESIGN-DASHBOARD.md`, `PRD.md` |
| **Menggantikan** | Bagian "Halaman Publik" pada `DESIGN-SYSTEM.md` |

> **Catatan akurasi:** nilai warna dan ukuran adalah estimasi dari gambar referensi. Rasio kontras yang tertulis adalah **perkiraan hitungan manual**; verifikasi ulang dengan alat kontras (mis. WebAIM Contrast Checker) sebelum rilis.
>
> **Perubahan dari `DESIGN-SYSTEM.md`:** nilai `copper-600` diubah menjadi `#9A6842` dan ditambah `copper-700`, karena teks putih pada `#B8855C` hanya sekitar **3,2:1** (di bawah AA 4,5:1). Lihat bagian 3.1.

---

## 1. Karakter Visual

**Sinematik, hangat, editorial.** Seperti membuka majalah fotografi di ruangan redup: foto menjadi pusat perhatian, UI bersuara pelan.

| Kata kunci | Wujud di desain |
| --- | --- |
| Sinematik | Hero full-bleed, overlay gradien gelap, seksi gelap bergantian dengan krem |
| Hangat | Satu aksen tembaga, foto *golden hour*, neutral berwarna hangat (bukan abu dingin) |
| Editorial | Judul serif besar, aksen script, huruf kapital berjarak lebar untuk label |
| Tegas & rapi | Radius 2px, garis tipis, grid disiplin, ruang kosong lega |

### Prinsip

1. **Foto lebih penting dari UI.** Jangan menaruh elemen dekoratif yang bersaing dengan foto.
2. **Satu aksen.** Tembaga adalah satu-satunya warna aksen. Jangan menambah warna lain.
3. **Satu aksi utama per layar.** CTA "Book Now" selalu mudah ditemukan, tidak pernah lebih dari satu tombol primer dalam satu viewport.
4. **Ritme gelap–terang.** Selang-seling seksi untuk menjaga perhatian dan memisahkan topik.
5. **Script itu bumbu.** Maksimal **satu frasa script per seksi**, tidak pernah untuk paragraf, label, atau tombol.
6. **Cepat itu bagian dari desain.** Halaman galeri yang lambat merusak kesan premium.

---

## 2. Struktur Halaman

### 2.1 Peta Situs

```
Header:  Beranda · Portofolio ▾ · Layanan & Harga · Studio · Tentang Kami · Kontak   [Book Now]
Footer:  Testimoni · Blog · FAQ · Syarat & Ketentuan · Karier
Flow:    /booking  (CTA global)
```

### 2.2 Ritme Latar Seksi (Beranda sebagai contoh)

| Urutan | Seksi | Latar |
| --- | --- | --- |
| 1 | Hero | Foto + overlay (gelap) |
| 2 | Strip nilai jual | `sand-100` |
| 3 | Layanan unggulan | `sand-50` |
| 4 | Testimoni + Tentang | `ink-900` |
| 5 | Paket populer | `sand-50` |
| 6 | CTA band | `sand-100` |
| 7 | Footer | `ink-950` |

Aturan: jangan menempatkan dua seksi dengan latar sama berurutan; kecuali dipisah garis `sand-200`.

---

## 3. Design Tokens

### 3.1 Warna

**Neutral hangat**

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--pub-ink-950` | `#0E0D0C` | Footer, overlay hero, teks di atas tembaga |
| `--pub-ink-900` | `#161412` | Seksi gelap, tombol gelap, teks utama di latar terang |
| `--pub-ink-800` | `#221F1C` | Kartu/panel pada seksi gelap |
| `--pub-ink-700` | `#3A3631` | Teks sekunder kuat di latar terang |
| `--pub-sand-50` | `#FBFAF8` | Latar seksi terang utama |
| `--pub-sand-100` | `#F5F2EE` | Strip fitur, CTA band, latar kartu |
| `--pub-sand-200` | `#E6E0D8` | Divider, border dekoratif (bukan border input) |
| `--pub-border-strong` | `#9A9288` | Border input/kontrol interaktif (≥3:1 terhadap putih) |
| `--pub-white` | `#FFFFFF` | Teks di atas gelap, permukaan formulir |

**Aksen tembaga**

| Token | Hex | Pemakaian | Kontras (perkiraan) |
| --- | --- | --- | --- |
| `--pub-copper-300` | `#D3A883` | Script & teks aksen di atas latar gelap | ≈ 8:1 di `ink-900` |
| `--pub-copper-500` | `#B8855C` | **Dekoratif & grafis**: ikon, bintang, underline nav, garis, fokus di latar gelap, eyebrow di latar gelap | ≈ 5,6:1 di `ink-900`; **bukan** untuk teks kecil di latar terang |
| `--pub-copper-600` | `#9A6842` | **Latar tombol primer** (teks putih) | ≈ 4,7:1 dengan putih |
| `--pub-copper-700` | `#84573A` | Teks tembaga di latar terang (eyebrow, tautan), hover tombol primer | ≈ 5,5:1 di `sand-100` |

**Teks**

| Token | Nilai | Latar |
| --- | --- | --- |
| `--pub-text-on-dark` | `#FFFFFF` | Judul pada gelap |
| `--pub-text-on-dark-muted` | `rgba(255,255,255,.72)` | Paragraf pada gelap |
| `--pub-text-on-light` | `#161412` | Judul pada terang |
| `--pub-text-on-light-muted` | `#6B645D` | Paragraf pada terang (≈ 5:1 di `sand-100`) |

**Semantik (formulir & status)**

| Token | Hex | Catatan |
| --- | --- | --- |
| `--pub-success` | `#2F7D55` | Pesan sukses, slot tersedia |
| `--pub-error` | `#B3362D` | Error validasi |
| `--pub-warning` | `#9A6200` | Slot ditahan, peringatan |
| `--pub-info` | `#2F5BC4` | Informasi netral |

> Semua status **wajib** disertai ikon dan teks, tidak hanya warna.

### 3.2 Tipografi

| Peran | Font | Fallback |
| --- | --- | --- |
| Display / judul | **Cormorant Garamond** (400, 500, 600) | `"Playfair Display", Georgia, serif` |
| Script aksen | **Pinyon Script** (400) | `"Allura", cursive` |
| UI & body | **Inter** (400, 500, 600) | `system-ui, "Segoe UI", sans-serif` |

> Gunakan `font-display: swap`, subset Latin, dan *self-host*. Muat hanya bobot yang dipakai.

| Style | Desktop | Mobile | LH | Weight | Catatan |
| --- | --- | --- | --- | --- | --- |
| Display (hero) | 72px | 44px | 1.05 | 400 | Serif, tracking `-0.01em`, maks 3 baris |
| Script accent | 80px | 52px | 1.0 | 400 | `copper-300`, overlap baris judul −0.15em |
| H1 halaman dalam | 56px | 40px | 1.1 | 400 | Serif |
| H2 seksi | 44px | 32px | 1.12 | 400 | Serif |
| H3 | 28px | 24px | 1.25 | 400 | Serif |
| H4 (judul kartu) | 20px | 18px | 1.3 | 500 | Serif |
| Eyebrow | 12px | 11px | 1.4 | 500 | Uppercase, tracking `0.22em` |
| Nav / tombol | 12px | 12px | 1 | 500 | Uppercase, tracking `0.12em` |
| Body L | 17px | 16px | 1.65 | 400 | Paragraf pengantar |
| Body | 15px | 15px | 1.65 | 400 | Teks umum |
| Small | 13px | 13px | 1.55 | 400 | Meta, caption |
| Caption | 12px | 12px | 1.5 | 400 | Jumlah foto, copyright |

Aturan teks:

- Lebar baca paragraf **45–75 karakter** (`max-width: 62ch`).
- Judul serif tidak boleh bold di atas 600; jangan memakai italic buatan.
- Angka harga memakai Inter dengan `tabular-nums`; judul harga boleh serif.
- Eyebrow selalu **di atas** judul, tidak pernah di bawah.

### 3.3 Spacing

Basis **4px**. Skala: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64 · 80 · 96 · 120`.

| Konteks | Mobile | Desktop |
| --- | --- | --- |
| Padding vertikal seksi | 64px | 96px (hero & CTA: 120px) |
| Padding samping container | 20px | 40px |
| Jarak eyebrow → judul | 12px | 16px |
| Jarak judul → paragraf | 16px | 20px |
| Jarak paragraf → tombol | 24px | 32px |
| Gap grid kartu | 12px | 20px |
| Padding kartu konten | 20px | 28px |

### 3.4 Radius, Border, Elevasi

| Token | Nilai | Dipakai |
| --- | --- | --- |
| `--pub-radius-sm` | `2px` | Tombol, kartu, input, gambar |
| `--pub-radius-md` | `4px` | Modal, dropdown, lightbox caption |
| `--pub-radius-full` | `999px` | Avatar, tombol play, indikator dot |
| Border tipis | `1px solid var(--pub-sand-200)` | Divider, kartu |
| Shadow modal | `0 24px 64px rgba(0,0,0,.45)` | Modal, lightbox |
| Shadow dropdown | `0 12px 32px rgba(14,13,12,.18)` | Submenu, popover |

Halaman publik **tidak memakai** bayangan pada kartu biasa; pemisahan dibuat lewat latar dan garis.

### 3.5 Overlay & Gradien

| Token | Nilai |
| --- | --- |
| `--pub-overlay-hero` | `linear-gradient(90deg, rgba(10,9,8,.78) 0%, rgba(10,9,8,.35) 55%, rgba(10,9,8,0) 100%)` |
| `--pub-overlay-hero-top` | `linear-gradient(180deg, rgba(10,9,8,.6) 0%, rgba(10,9,8,0) 28%)` (untuk keterbacaan navbar) |
| `--pub-overlay-card` | `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.78) 100%)` |
| `--pub-overlay-lightbox` | `rgba(10,9,8,.94)` |

### 3.6 Motion

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)` | Reveal, panel |
| `--ease-std` | `cubic-bezier(.2,0,0,1)` | Hover, state |
| `--dur-fast` | `150ms` | Hover tombol/tautan |
| `--dur-base` | `250ms` | Dropdown, accordion |
| `--dur-slow` | `600ms` | Zoom gambar |
| `--dur-reveal` | `700ms` | Reveal saat scroll (fade-up 20px, stagger 80ms) |

`prefers-reduced-motion: reduce` → matikan zoom, parallax, stagger, marquee, dan counter animasi (tampilkan nilai akhir).

### 3.7 Z-index

`base 0 · sticky-cta 20 · navbar 40 · drawer 50 · modal/lightbox 60 · toast 70`

### 3.8 Breakpoint

| Nama | Min-width | Kolom grid | Gutter |
| --- | --- | --- | --- |
| `xs` | 360px | 4 | 16px |
| `sm` | 640px | 4 | 20px |
| `md` | 768px | 8 | 20px |
| `lg` | 1024px | 12 | 24px |
| `xl` | 1280px | 12 | 24px |
| `2xl` | 1536px | 12 | 24px (container tetap 1200px) |

Container konten **1200px**; seksi hero dan galeri boleh *full-bleed*.

---

## 4. Ikon & Citra

### 4.1 Ikon

- Line icon, stroke **1.5px**, sudut membulat, grid 24px (Lucide / Phosphor Regular).
- Ikon fitur 28–32px, ikon UI 20px, ikon footer 16–18px.
- Warna ikon: `ink-900` (terang), putih (gelap), `copper-500` (dekoratif).
- Ikon dekoratif memakai `aria-hidden="true"`; ikon fungsional wajib berlabel.

### 4.2 Arahan Foto

| Aspek | Panduan |
| --- | --- |
| Nuansa | Golden hour, kontras hangat, kedalaman bidang tipis; hindari tone dingin kebiruan |
| Hero | Subjek di **sisi kanan**, area kiri relatif gelap/kosong untuk teks |
| Kartu kategori | Potret vertikal 3:4, subjek di tengah-atas agar tidak tertutup label |
| Galeri | Campur orientasi, urutan dibuat agar warna dan mood berpindah mulus |
| Konsistensi | Satu grading per set; hitam sedikit terangkat, highlight hangat |
| Rasio standar | Hero 16:9 (mobile 4:5), kartu 3:4, artikel 3:2, tim 4:5, studio 4:3 |

### 4.3 Spesifikasi Teknis Gambar

- Format **AVIF → WebP → JPEG** (fallback).
- Lebar `srcset`: 480 / 768 / 1080 / 1440 / 1920.
- Wajib: `width`/`height` (cegah CLS), `alt` deskriptif, blur placeholder (LQIP), `loading="lazy"` kecuali hero (`fetchpriority="high"`).
- Hapus metadata lokasi (EXIF GPS) pada semua foto publik.
- Foto yang menampilkan wajah orang: pastikan izin publikasi (lihat Syarat & Ketentuan).

### 4.4 Elemen Dekoratif

- Ilustrasi botanikal garis tipis (opasitas 25–40%) hanya di sudut seksi gelap, maksimal satu per halaman.
- Teks sosial vertikal di tepi kanan hero (desktop saja), uppercase 11px, tracking `0.25em`.

---

## 5. Komponen Global

### 5.1 Navbar

| Properti | Nilai |
| --- | --- |
| Tinggi | 80px (desktop) · 64px (mobile) |
| Padding samping | 40px / 20px |
| Awal | Transparan di atas hero + `--pub-overlay-hero-top` |
| Setelah scroll >40px | `rgba(14,13,12,.92)` + `backdrop-filter: blur(12px)`, border bawah `rgba(255,255,255,.08)`, tinggi menyusut ke 68px |
| Susunan | Logo kiri · menu tengah · tombol outline "Book Now" kanan |
| Item menu | 12px uppercase tracking `0.12em`, putih 85% → 100% saat hover |
| Item aktif | Underline `copper-500` 2px, lebar 24px, offset 8px di bawah teks |
| Submenu (Portofolio) | Panel `ink-900`, radius 4px, padding 12px, daftar kategori + jumlah foto, muncul 150ms |
| Halaman tanpa hero gelap | Navbar langsung dalam mode solid |

**Mobile (<1024px):** ikon hamburger → drawer penuh dari kanan (`ink-950`), menu 24px serif, tombol "Book Now" primer di bagian bawah, sosial di kaki drawer. Focus trap, `Esc` menutup.

**Sticky CTA mobile:** bar bawah tinggi 56px berisi "Book Now" (primer penuh lebar); disembunyikan di `/booking`.

### 5.2 Tombol

| Varian | Latar | Teks | Border | Dipakai |
| --- | --- | --- | --- | --- |
| Primary | `copper-600` | putih | – | CTA utama |
| Outline-light | transparan | putih | 1px `rgba(255,255,255,.7)` | Sekunder di atas gelap |
| Outline-dark | transparan | `ink-900` | 1px `ink-900` | Sekunder di atas terang |
| Dark | `ink-900` | putih | – | Aksi di atas terang |
| Link | – | `copper-700` / `copper-300` (gelap) | – | Tautan panah "Selengkapnya →" |

| Ukuran | Tinggi | Padding X | Font |
| --- | --- | --- | --- |
| L | 52px | 32px | 12px |
| M (default) | 46px | 24px | 12px |
| S | 38px | 16px | 11px |

Detail: radius 2px, uppercase, tracking `0.12em`, ikon panah 16px dengan jarak 12px. **State:** hover primer → `copper-700`, panah bergeser 4px; hover outline → isi putih 10%; focus → ring 2px (`copper-500` di gelap, `copper-700` di terang) offset 2px; disabled → opasitas 45% + `cursor: not-allowed`; loading → spinner 16px menggantikan ikon, lebar tombol tetap.

### 5.3 Eyebrow + SectionHeading

```
FEATURED WORK                        ← eyebrow
Every Picture Tells                  ← H2 serif
A Beautiful Story                    ← (opsional) script copper-300 pada 1 frasa
Paragraf pendukung (maks 62ch).      ← body muted
```

Varian: rata kiri (default), tengah (untuk CTA & FAQ), split (judul kiri, deskripsi + tombol kanan; mobile bertumpuk).

### 5.4 PageHero (halaman dalam)

- Tinggi 320px (desktop) · 240px (mobile), foto + `--pub-overlay-hero`, navbar solid/transparan.
- Isi: breadcrumb (12px, putih 70%, separator `/`), H1 serif, deskripsi satu kalimat.
- Tanpa tombol primer, kecuali halaman tertentu (mis. Layanan).

### 5.5 Kartu

**Kartu kategori / layanan (foto)**

- Rasio 3:4, radius 2px, overlay `--pub-overlay-card`.
- Label kiri-bawah, padding 20px: nama (11px uppercase tracking `0.14em`, putih) + jumlah foto (12px, putih 75%).
- Hover: gambar `scale(1.04)` 600ms, panah kecil muncul di kanan-bawah, overlay sedikit lebih gelap.
- Seluruh kartu adalah satu tautan (satu tab stop).

**Kartu paket harga**

```
┌──────────────────────────────┐
│ [TERLARIS]            (badge)│
│ Paket Signature     (H3 serif)│
│ Rp 2.500.000   ~~Rp 3.000.000~~│
│ ─────────────────────────────│
│ ✓ Durasi 90 menit            │
│ ✓ 25 file edit               │
│ ✓ 2 cetak 8R                 │
│ ✓ 3 kostum                   │
│ — Bonus album                │
│ [ PILIH PAKET → ]            │
└──────────────────────────────┘
```

- Latar putih, border `sand-200`; **terlaris:** border `copper-500` 1.5px + badge `copper-600` di atas kartu.
- Padding 28px, harga 32px serif, harga coret 14px `text-muted`.
- Daftar fasilitas: ikon centang `copper-500`, item tidak tersedia memakai "—" abu + teks muted (bukan hanya warna).
- Hover: border `copper-500`, naik 2px (hanya `transform`).

**Kartu artikel (blog)**

- Gambar 3:2 radius 2px · kategori (eyebrow 11px) · judul H4 serif maks 2 baris · ringkasan 2 baris (muted) · meta "5 mnt baca · 12 Nov 2026".
- Hover: judul garis bawah tembaga, gambar zoom 1.03.

**Kartu testimoni**

- Latar putih (terang) atau `ink-800` (gelap), padding 28px: ikon kutip `copper-500` 28px, kutipan serif 20px, bintang `copper-500` (isi untuk skor, outline untuk sisanya, plus `aria-label="5 dari 5"`), avatar 40px + nama (13px/600) + jenis sesi (12px muted).

**Kartu tim**

- Foto 4:5, nama H4, peran eyebrow, bio 2 baris; hover menampilkan spesialisasi dan tautan sosial dengan fade 250ms.

**Kartu tema set / properti studio**

- Tema: foto 4:3 + nama + tag (chip). Properti: kotak ikon 56px + nama + label "Gratis"/"Tambah biaya".

### 5.6 Chip, Badge, Tag

| Komponen | Spesifikasi |
| --- | --- |
| Badge status (Terlaris, Promo) | Tinggi 24px, 11px uppercase tracking `0.1em`, radius 2px, `copper-600` + teks putih |
| Chip filter | Tinggi 36px, padding 16px, border 1px `border-strong`; aktif = `ink-900` + teks putih |
| Tag tema | Tinggi 24px, `sand-100` + teks `ink-700`, tanpa border |

### 5.7 Tab / Filter Kategori

- Baris horizontal, scroll-x di mobile (tanpa scrollbar tampak, ada fade di tepi).
- Item uppercase 12px; aktif memakai underline `copper-500` 2px; **sticky** di bawah navbar pada halaman Portofolio dan Layanan.
- Status aktif disinkronkan ke URL; tombol Back browser bekerja sebagaimana mestinya.

### 5.8 Accordion (FAQ, perbandingan paket)

- Header 64px, judul H4 serif, ikon `+`/`−` 20px di kanan, border bawah `sand-200`.
- Buka: tinggi animasi 250ms; konten padding 0 0 24px; `aria-expanded`, `aria-controls`.
- Permalink per item (`#reschedule`), saat dibuka dari URL, otomatis scroll dan terbuka.

### 5.9 Lightbox

| Properti | Nilai |
| --- | --- |
| Latar | `--pub-overlay-lightbox` |
| Gambar | `object-fit: contain`, maks 90vw × 82vh |
| Kontrol | Tutup (kanan atas), panah kiri/kanan (44px, bulat), counter "3 / 24", salin tautan |
| Footer | Caption (13px, putih 80%) + tombol "Pesan gaya ini" (primer S) |
| Gestur | Swipe kiri/kanan, pinch-zoom (mobile), `←` `→` `Esc` |
| Aksesibilitas | `role="dialog" aria-modal="true"`, focus trap, fokus kembali ke pemicu |
| Pra-muat | Muat gambar sebelum/sesudah saat ini |

### 5.10 Modal & Video (Showreel)

- Panel `ink-900`, radius 4px, rasio video 16:9, padding 0; tutup 44px di kanan atas.
- Video tidak autoplay bersuara; tampilkan poster dan kontrol native.

### 5.11 Formulir

| Elemen | Spesifikasi |
| --- | --- |
| Label | 12px/500 uppercase tracking `0.1em`, `ink-700`, jarak 8px ke input |
| Input / Select / Textarea | Tinggi 48px (textarea min 140px), padding 0 16px, radius 2px, border 1px `border-strong`, latar putih |
| Placeholder | `#6B645D` (jangan menggantikan label) |
| Hover | Border `ink-700` |
| Fokus | Border `copper-700` + ring 3px `rgba(132,87,58,.25)` |
| Error | Border `error`, ikon ⚠ + pesan 13px di bawah (`aria-describedby`), tanpa mengosongkan input |
| Sukses | Ikon centang kecil di kanan (opsional) |
| Disabled | Latar `sand-100`, teks muted |
| Wajib | Tanda `*` + `aria-required`, jelaskan di awal formulir |
| Checkbox/Radio | 20px, radius 2px (checkbox) / bulat (radio), centang `copper-600`; area klik label ≥44px |
| Telepon | Prefix `+62`, validasi format Indonesia, `inputmode="tel"` |
| Di seksi gelap | Latar `rgba(255,255,255,.06)`, border `rgba(255,255,255,.4)`, teks putih |

Pola: validasi saat *blur* dan saat *submit*; ringkasan error di atas formulir panjang dengan tautan ke field; fokus dipindah ke error pertama.

### 5.12 Stepper (Booking)

- 4 langkah, lingkaran 32px dihubungkan garis 1px.
- Selesai = `copper-600` + ikon centang; aktif = cincin `copper-600` + angka; belum = `border-strong`.
- Label di bawah lingkaran (desktop); mobile hanya "Langkah 2 dari 4 · Tanggal & Jam".
- Langkah selesai dapat diklik untuk kembali tanpa kehilangan data.

### 5.13 Kalender & Slot Picker

| Elemen | Spesifikasi |
| --- | --- |
| Sel hari | 44×44px, radius 2px, angka 14px |
| Tersedia | Latar putih, teks `ink-900`, titik kecil `success` di bawah angka |
| Dipilih | Latar `copper-600`, teks putih |
| Hari ini | Cincin 1px `ink-900` |
| Penuh/libur | Teks `#8F877D` + coretan diagonal, `aria-disabled`, tooltip "Penuh" |
| Header | Bulan serif 24px + panah 44px; tombol "Hari ini" |
| Legenda | Di bawah kalender: Tersedia · Penuh · Dipilih |
| Slot jam | Chip 44px; tersedia = border `border-strong`; dipilih = `copper-600`; penuh = coret + label "Penuh"; ditahan = ikon jam + countdown "09:42" |
| Navigasi keyboard | Panah antar hari, `PageUp/PageDown` bulan, `Enter` memilih |
| Pengumuman | `aria-live="polite"`: "Slot 14.00 dipilih. Sisa waktu penahanan 10 menit." |

### 5.14 Panel Ringkasan Booking

- Desktop: kolom kanan sticky (lebar 360px), latar `sand-100`, padding 28px.
- Mobile: bottom sheet ringkas (total + tombol "Lanjut"), dapat dibuka untuk rincian.
- Isi: paket, tanggal & jam, ruang, add-on, subtotal, diskon, **total**, **DP** (disorot dengan garis atas tembaga).

### 5.15 Footer

- Latar `ink-950`, padding 80px/48px, teks `white/70`.
- 5 kolom desktop: Brand (logo + 3 baris deskripsi) · Quick Links · Layanan · Ikuti Kami · Hubungi Kami; tablet 3 kolom; mobile 1 kolom dengan accordion untuk tautan.
- Baris pendukung: Testimoni · Blog · FAQ · Syarat & Ketentuan · Kebijakan Privasi · Karier (12px).
- Judul kolom 11px uppercase tracking `0.2em`, putih.
- Baris bawah: garis `rgba(255,255,255,.1)`, copyright 12px `white/50` di tengah.

### 5.16 CTA Band

- Latar `sand-100`, padding 56px; susunan horizontal: ikon kalender dalam lingkaran `ink-900` 72px · judul serif 28px dua baris · divider vertikal · teks pendukung · tombol Dark.
- Mobile: bertumpuk, rata tengah.

### 5.17 Elemen Lain

| Komponen | Spesifikasi singkat |
| --- | --- |
| Timeline (Tentang Kami) | Garis vertikal 1px `sand-200`, titik `copper-500` 10px, tahun serif 28px |
| Counter angka | Serif 56px, label eyebrow; hitung sekali saat terlihat |
| Marquee logo klien | Logo grayscale 60% → warna saat hover, tinggi 32px, kecepatan 40s, berhenti saat hover/fokus |
| Breadcrumb | 12px, `/` pemisah, item terakhir tidak berupa tautan, `aria-label="Breadcrumb"` |
| Pagination / Muat lebih | Tombol outline-dark M di tengah; pagination angka 44px untuk blog |
| Toast | Kanan-bawah, `ink-900`, ikon status, auto-dismiss 5 detik, `role="status"` |
| Peta | Bingkai radius 2px, tinggi 420px (mobile 320px), muat setelah klik atau saat terlihat |
| Skeleton | Latar `sand-100` dengan shimmer lembut 1.4s |
| Empty state | Ikon line 48px, judul serif 24px, satu kalimat, satu tombol |

---

## 6. Spesifikasi Per Halaman

Format: **susunan seksi → latar → catatan layout.** Detail konten ada di prompt per halaman dan `PRD.md`.

### 6.1 Beranda `/`

```
┌─────────────────────────────────────────────────────────────┐
│ NAVBAR (transparan)                                [Book Now]│
│                                                              │
│  CAPTURING MOMENTS                         ┌─────────────┐  │
│  Turning Moments                           │ foto subjek │  │ HERO
│  Into Timeless                             │  (kanan)    │  │ gelap
│  Memories (script)                         └─────────────┘  │
│  [Book Now →] [Lihat Portofolio]  ▶ Watch Showreel      IG|FB│
├─────────────────────────────────────────────────────────────┤
│ ◎ Kualitas │ ♡ Personal │ ◷ Hasil Abadi │ ✦ Dipercaya      │ sand-100
├─────────────────────────────────────────────────────────────┤
│ FEATURED WORK                              deskripsi [Semua]│ sand-50
│ [3:4][3:4][3:4][3:4][3:4]                                    │
├─────────────────────────────────────────────────────────────┤
│ "Testimoni…" │ foto tim │ ABOUT ME … [Selengkapnya]         │ ink-900
├─────────────────────────────────────────────────────────────┤
│ PAKET POPULER   [kartu][kartu][kartu]                        │ sand-50
├─────────────────────────────────────────────────────────────┤
│ ◉ Siap mengabadikan momen spesialmu?        [Book Now]      │ sand-100
└─────────────────────────────────────────────────────────────┘
```

- Hero tinggi `min(100svh, 760px)`; konten teks maks 560px, bergaris dasar vertikal tengah-bawah.
- Galeri 5 kolom → 3 → 2 (mobile: scroll-snap horizontal, kartu 72% lebar).
- Testimoni–Tentang: 3 kolom (4/4/4) dengan divider vertikal; mobile menjadi bertumpuk: testimoni → foto → tentang.

### 6.2 Portofolio `/portofolio` & `/portofolio/[kategori]`

- PageHero → **filter sticky** → grid masonry (3/2/1–2 kolom, gap 16px) → "Muat lebih banyak".
- Hero portofolio memakai satu cover penuh (`clamp(440px, 62svh, 600px)`) dengan teks di kiri-bawah; cover antar kategori dipilih manual lewat indikator di kanan-bawah, tanpa rotasi otomatis.
- Latar `sand-50`; tidak ada elemen dekoratif agar fokus ke foto.
- Hover foto: overlay gradien tipis + ikon perbesar; **tanpa** teks di atas foto kecuali kartu kategori.
- Halaman kategori: hero sampul dengan jumlah foto → grid → blok "Paket untuk kategori ini" (latar `sand-100`) → CTA band.

### 6.3 Layanan & Harga `/layanan`

- PageHero → anchor tabs sticky → per kategori: H2 + deskripsi + grid paket (2–4 kolom) → Add-on (daftar dua kolom, harga rata kanan) → Tabel perbandingan → info DP → CTA.
- Latar kategori bergantian `sand-50` / `sand-100`.
- Tabel perbandingan: kolom paket terlaris diberi latar `copper-500` 8% opasitas dan header tembaga; baris fasilitas dengan ikon ✓/—; di mobile menjadi accordion per paket.

### 6.4 Studio `/studio`

- PageHero foto interior → Ruang (blok selang-seling 7/5 kolom, foto 4:3 dan teks) → Tema set (grid 4/3/2 + filter tag) → Properti (grid ikon 6/4/3) → Peralatan (dua kolom, daftar bergaris) → Tur (carousel) → Aturan (latar gelap, 3 ikon) → CTA.
- Blok ruang: ukuran, kapasitas, fitur disajikan sebagai baris "ikon + angka + label" 13px.

### 6.5 Booking `/booking`

```
┌─────────────────────────────────────────────────────────┐
│ ① Paket ─ ② Jadwal ─ ③ Data ─ ④ Bayar DP                │
├──────────────────────────────────────┬──────────────────┤
│  [kalender bulan]    [slot jam]      │  RINGKASAN       │
│                                      │  Paket …         │
│                                      │  Total   Rp …    │
│  [← Kembali]            [Lanjut →]   │  DP      Rp …    │
└──────────────────────────────────────┴──────────────────┘
```

- **Navbar solid**, tanpa footer penuh (footer ringkas), tanpa sticky CTA.
- Latar `sand-50`; panel formulir putih; ringkasan `sand-100`.
- Halaman konfirmasi: ikon centang `success` besar (64px), kode booking serif 32px, tombol .ics / WhatsApp / reschedule.
- Error bentrok jadwal: banner `warning` di atas slot + saran 3 slot terdekat.

### 6.6 Tentang Kami `/tentang-kami`

- PageHero → Sejarah (timeline, `sand-50`) → Visi & Misi (2 kartu, `sand-100`) → Nilai merek (grid ikon 3×2) → **Tim** (latar gelap, grid 4/3/2, script accent "Meet the Team") → Angka pencapaian → BTS (galeri kecil) → CTA + tautan Karier.

### 6.7 Kontak `/kontak`

- PageHero → 2 kolom (5/7): info (ikon + teks, jam operasional dengan badge Buka/Tutup `success`/`error`) dan formulir → peta lebar penuh → FAQ singkat (accordion 3 item) → footer.
- Tombol WhatsApp: varian Dark dengan ikon; jangan memakai hijau merek WhatsApp agar palet tetap konsisten.

### 6.8 Testimoni & Klien `/testimoni`

- PageHero → ringkasan rating (skor serif 64px + bar distribusi) → filter → masonry ulasan → video → marquee logo (`sand-100`) → studi kasus (2–3 kartu horizontal) → form ulasan → CTA.

### 6.9 Blog `/blog`, `/blog/[slug]`

- Daftar: PageHero → artikel unggulan (gambar 7 kolom + teks 5 kolom) → filter & pencarian → grid 3/2/1 → paginasi → newsletter (latar gelap).
- Detail: hero image 16:9 → kolom artikel **680px** (body 18px/1.75) + daftar isi sticky (260px) → CTA tengah → penulis → artikel terkait.
- Blockquote: serif 24px italic dilarang → gunakan serif tegak 24px dengan garis kiri `copper-500` 2px.

### 6.10 FAQ `/faq`

- PageHero kecil + pencarian → tab kategori → accordion (kolom 800px, tengah) → kotak "Tidak menemukan jawaban?" (latar `sand-100`, 2 tombol: WhatsApp & Kontak).

### 6.11 Syarat & Ketentuan / Kebijakan Privasi

- Layout dokumen: daftar isi sticky 240px + konten 680px, body 16px/1.75, H2 serif 28px bernomor.
- Tanpa hero foto (PageHero polos `ink-900`), label "Terakhir diperbarui" 12px, tombol cetak (gaya cetak: hitam-putih, tanpa navbar/footer).

### 6.12 Karier `/karier`, `/karier/[slug]`

- PageHero → "Mengapa bergabung" (3–4 kartu ikon) → daftar lowongan (baris 72px: posisi serif, tipe chip, lokasi, tanggal tutup, panah) → proses seleksi (stepper 4 tahap) → form lamaran.
- State kosong: ilustrasi ikon kamera line + "Belum ada lowongan terbuka" + tombol "Kirim portofolio".
- Dropzone CV: dashed 1.5px `border-strong`, radius 2px, status file dengan ikon dan tombol hapus.

### 6.13 Halaman Sistem

- **404:** latar gelap, angka "404" serif 120px `copper-300`, tombol ke Beranda & Portofolio.
- **500/maintenance:** pesan ramah + tautan WhatsApp.
- **Terima kasih (form):** ikon centang, ringkasan, tautan lanjut.

---

## 7. Matriks State

| Komponen | Default | Hover | Fokus | Aktif/Pressed | Disabled | Loading | Error |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Tombol primer | `copper-600` | `copper-700` | Ring 2px | Skala 0.98 | Opasitas 45% | Spinner | – |
| Tautan teks | Garis bawah offset 4px | Warna `copper-700` | Ring | – | Muted | – | – |
| Input | Border strong | Border `ink-700` | Border `copper-700` + ring | – | Latar `sand-100` | – | Border error + pesan |
| Kartu foto | Overlay standar | Zoom 1.04 | Ring 2px dalam kartu | – | – | Skeleton | Placeholder + ikon |
| Chip filter | Outline | Border `ink-900` | Ring | Latar `ink-900` | – | – | – |
| Slot jam | Outline | Border `copper-600` | Ring | `copper-600` | Coret + "Penuh" | Skeleton | Banner error |

---

## 8. Responsif

| Pola | ≥1024 | 768–1023 | <768 |
| --- | --- | --- | --- |
| Navbar | Menu penuh | Hamburger | Hamburger + sticky CTA |
| Hero | 2 zona (teks kiri, foto kanan terlihat) | Teks di atas foto, overlay lebih kuat | Foto 4:5 sebagai latar, teks bawah |
| Strip fitur | 4 kolom | 2×2 | 1 kolom/2×2 ringkas |
| Galeri kartu | 5 kolom | 3 | Scroll-snap horizontal |
| Grid paket | 3–4 kolom | 2 | 1 (swipe horizontal opsional) |
| Footer | 5 kolom | 3 | 1 + accordion |
| Form 2 kolom | 2 | 1 | 1 |
| Booking | 2 kolom + ringkasan sticky | 1 + ringkasan di atas | 1 + bottom sheet |

Aturan: tidak ada scroll horizontal pada `body`; target sentuh ≥44px; jangan menyembunyikan konten penting (harga, jam) pada mobile.

---

## 9. Aksesibilitas (WCAG 2.1 AA)

- Kontras teks ≥4,5:1 (≥3:1 untuk teks besar & komponen UI). Teks di atas foto **wajib** punya overlay.
- Gunakan warna tembaga sesuai peran (bagian 3.1); **jangan** memakai `copper-500` untuk teks kecil di latar terang.
- Struktur heading berurutan (satu `h1` per halaman); landmark `header/nav/main/footer`; tautan "Lewati ke konten".
- Fokus selalu terlihat; urutan tab logis; tidak ada *keyboard trap* kecuali di modal (dengan `Esc`).
- Semua foto portofolio punya `alt` yang deskriptif (subjek, suasana); foto dekoratif `alt=""`.
- Carousel: tombol jeda, tidak auto-rotate saat hover/fokus, `aria-live="off"` saat berputar otomatis.
- Video: kontrol terlihat, caption/teks pengganti bila tersedia.
- Formulir: label terhubung, pesan error spesifik ("Nomor WhatsApp harus diawali 08 atau +62"), tidak mengandalkan warna.
- `prefers-reduced-motion` dan `prefers-color-scheme` (halaman publik tetap mode tampilan sendiri; tidak ada dark mode terpisah).

---

## 10. Gaya Bahasa (Microcopy)

| Prinsip | Contoh |
| --- | --- |
| Hangat, jelas, tidak berlebihan | "Pilih tanggal yang cocok untukmu" bukan "Silakan memilih tanggal sesi" |
| Konsisten sapaan | Pilih satu: **kamu** (santai) atau **Anda** (formal), terapkan di semua halaman |
| CTA berbasis aksi | "Book Now", "Lihat Paket", "Kirim Pesan", "Bayar DP" |
| Error membantu | "Slot 14.00 baru saja terisi. Coba 15.30 atau 16.00?" |
| Hindari klise | Jangan terlalu banyak "abadikan momen indah"; ganti dengan hal konkret (durasi, jumlah file, estimasi edit) |

---

## 11. Implementasi

### 11.1 CSS Variables

```css
:root {
  /* Warna */
  --pub-ink-950:#0E0D0C; --pub-ink-900:#161412; --pub-ink-800:#221F1C; --pub-ink-700:#3A3631;
  --pub-sand-50:#FBFAF8; --pub-sand-100:#F5F2EE; --pub-sand-200:#E6E0D8;
  --pub-border-strong:#9A9288; --pub-white:#FFFFFF;
  --pub-copper-300:#D3A883; --pub-copper-500:#B8855C;
  --pub-copper-600:#9A6842; --pub-copper-700:#84573A;
  --pub-text-on-dark:#FFFFFF; --pub-text-on-dark-muted:rgba(255,255,255,.72);
  --pub-text-on-light:#161412; --pub-text-on-light-muted:#6B645D;
  --pub-success:#2F7D55; --pub-error:#B3362D; --pub-warning:#9A6200; --pub-info:#2F5BC4;

  /* Bentuk */
  --pub-radius-sm:2px; --pub-radius-md:4px; --pub-radius-full:999px;

  /* Overlay */
  --pub-overlay-hero:linear-gradient(90deg,rgba(10,9,8,.78) 0%,rgba(10,9,8,.35) 55%,rgba(10,9,8,0) 100%);
  --pub-overlay-hero-top:linear-gradient(180deg,rgba(10,9,8,.6) 0%,rgba(10,9,8,0) 28%);
  --pub-overlay-card:linear-gradient(180deg,rgba(0,0,0,0) 45%,rgba(0,0,0,.78) 100%);
  --pub-overlay-lightbox:rgba(10,9,8,.94);

  /* Font */
  --font-display:"Cormorant Garamond","Playfair Display",Georgia,serif;
  --font-script:"Pinyon Script","Allura",cursive;
  --font-sans:"Inter",system-ui,"Segoe UI",sans-serif;

  /* Motion */
  --ease-out:cubic-bezier(.16,1,.3,1); --ease-std:cubic-bezier(.2,0,0,1);
  --dur-fast:150ms; --dur-base:250ms; --dur-slow:600ms; --dur-reveal:700ms;

  /* Layout */
  --container:1200px; --nav-h:80px; --nav-h-mobile:64px;
}

@media (prefers-reduced-motion: reduce) {
  *,*::before,*::after { animation-duration:.01ms !important; transition-duration:.01ms !important; scroll-behavior:auto !important; }
}

:where(a,button,input,select,textarea,[tabindex]):focus-visible {
  outline:2px solid var(--pub-copper-700); outline-offset:2px;
}
.on-dark :where(a,button,input,select,textarea,[tabindex]):focus-visible {
  outline-color: var(--pub-copper-500);
}
```

### 11.2 Tailwind

```js
// tailwind.config.js (extend)
colors: {
  ink:    { 950:"#0E0D0C", 900:"#161412", 800:"#221F1C", 700:"#3A3631" },
  sand:   { 50:"#FBFAF8", 100:"#F5F2EE", 200:"#E6E0D8", strong:"#9A9288" },
  copper: { 300:"#D3A883", 500:"#B8855C", 600:"#9A6842", 700:"#84573A" },
},
fontFamily: {
  display:['"Cormorant Garamond"',"Georgia","serif"],
  script:['"Pinyon Script"',"cursive"],
  sans:["Inter","system-ui","sans-serif"],
},
borderRadius: { sm:"2px", md:"4px" },
letterSpacing: { eyebrow:"0.22em", nav:"0.12em", label:"0.1em" },
maxWidth: { container:"1200px", prose:"62ch" },
```

### 11.3 Contoh Komponen

```html
<!-- Tombol primer -->
<a href="/booking"
   class="inline-flex items-center gap-3 h-[46px] px-6 rounded-sm bg-copper-600 text-white
          text-[12px] font-medium uppercase tracking-nav transition-colors duration-150
          hover:bg-copper-700 focus-visible:outline-2 focus-visible:outline-offset-2">
  Book Now <span aria-hidden="true">→</span>
</a>

<!-- Section heading di latar gelap -->
<header class="max-w-prose">
  <p class="text-[12px] font-medium uppercase tracking-eyebrow text-copper-500">Featured Work</p>
  <h2 class="mt-4 font-display text-[44px] leading-[1.12] text-white">
    Every Picture Tells <span class="font-script text-copper-300">a Story</span>
  </h2>
</header>
```

---

## 12. Checklist Desain

- [ ] Hanya satu aksen (tembaga) dan sesuai peran per token.
- [ ] Teks kecil di latar terang tidak memakai `copper-500`.
- [ ] Judul serif, UI sans; script maksimal 1 frasa per seksi.
- [ ] Seksi dengan latar sama tidak berurutan.
- [ ] Hero: subjek foto di kanan, teks terbaca di atas overlay.
- [ ] Setiap halaman punya satu tombol primer utama di layar pertama.
- [ ] Semua gambar: `alt`, dimensi, format modern, tanpa GPS EXIF.
- [ ] Focus ring terlihat pada setiap elemen interaktif.
- [ ] Booking: slot penuh jelas, error bentrok ditangani, ringkasan selalu terlihat.
- [ ] Diuji di 360 / 768 / 1024 / 1440px dan dengan keyboard saja.
- [ ] LCP ≤ 2,5 dtk pada Beranda dan halaman Portofolio.
- [ ] `prefers-reduced-motion` ditangani.
