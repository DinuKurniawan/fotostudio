# DESIGN SYSTEM

Dokumen ini adalah acuan visual dan komponen untuk dua area produk:

| Area | Referensi | Karakter |
| --- | --- | --- |
| **Halaman Publik** (landing, portfolio, booking) | Gambar 1 – *Lenscraft Photography* | Sinematik, hangat, elegan, editorial |
| **Dashboard Admin** | Gambar 2 – *Finexy* | Bersih, modern, lembut, data-friendly |

> **Catatan:** Nilai warna, ukuran, dan font di bawah ini adalah **estimasi dari gambar referensi**, bukan hasil ekstraksi dari file desain asli. Sesuaikan bila ada file Figma/brand guideline resmi.

---

## 1. Prinsip Desain

### Halaman Publik

1. **Foto adalah pahlawan.** Layout memberi ruang bagi fotografi; UI harus "mundur" dan tidak bersaing.
2. **Kontras gelap–terang.** Seksi gelap (hero, about, footer) diselingi seksi krem terang (fitur, galeri, CTA) untuk ritme visual.
3. **Elegan dan hemat.** Satu warna aksen (tembaga), tipografi serif besar, banyak ruang kosong.
4. **Satu aksi utama per layar.** Tombol "Book a Session" selalu mudah ditemukan.

### Dashboard

1. **Lembut dan berlapis.** Latar abu terang → kontainer putih → panel abu muda. Kedalaman dibuat dari lapisan warna, bukan bayangan tebal.
2. **Angka adalah fokus.** Metrik ditampilkan besar dan tebal, label kecil dan redup.
3. **Aksen oranye dipakai hemat.** Hanya untuk satu kartu sorotan, grafik, progress, dan elemen penting.
4. **Hitam untuk aksi utama.** Tombol primer, tab aktif, dan ikon aktif berwarna hitam pekat.

---

## 2. Design Tokens

Semua token ditulis sebagai CSS custom properties. Gunakan token, **jangan hardcode** nilai di komponen.

### 2.1 Warna – Halaman Publik

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--pub-ink-950` | `#0E0D0C` | Latar hero/overlay, footer |
| `--pub-ink-900` | `#161412` | Latar seksi gelap (about), tombol gelap |
| `--pub-ink-800` | `#221F1C` | Panel di atas latar gelap, border gelap |
| `--pub-sand-50` | `#FBFAF8` | Latar seksi terang (galeri) |
| `--pub-sand-100` | `#F5F2EE` | Latar strip fitur & CTA band |
| `--pub-sand-200` | `#E6E0D8` | Divider, border pada seksi terang |
| `--pub-copper-300` | `#D3A883` | Teks script/aksen di atas latar gelap |
| `--pub-copper-500` | `#B8855C` | **Aksen utama:** eyebrow, tombol primer, bintang, underline nav |
| `--pub-copper-600` | `#A2704A` | Hover/pressed tombol primer |
| `--pub-text-on-dark` | `#FFFFFF` | Judul pada latar gelap |
| `--pub-text-on-dark-muted` | `rgba(255,255,255,.72)` | Paragraf pada latar gelap |
| `--pub-text-on-light` | `#161412` | Judul pada latar terang |
| `--pub-text-on-light-muted` | `#6B645D` | Paragraf pada latar terang |

### 2.2 Warna – Dashboard

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--dash-bg` | `#ECECEC` | Latar halaman luar |
| `--dash-surface` | `#FFFFFF` | Shell, kartu, tabel |
| `--dash-surface-muted` | `#F4F4F3` | Panel dalam kartu, kartu stat, input, header tabel |
| `--dash-border` | `#E8E8E6` | Garis tipis, border tabel |
| `--dash-ink` | `#1A1A18` | Teks utama, tombol primer, tab/ikon aktif |
| `--dash-text-secondary` | `#6E6E6A` | Subjudul, label |
| `--dash-text-tertiary` | `#9C9C97` | Placeholder, sumbu grafik, teks bantu |
| `--dash-brand-400` | `#F47B4F` | Ujung terang gradien |
| `--dash-brand-500` | `#F15A29` | **Aksen utama:** kartu sorotan, logo, progress, grafik |
| `--dash-brand-600` | `#D94818` | Hover/pressed |
| `--dash-gradient-brand` | `linear-gradient(135deg,#F7773F 0%,#EE4F1F 100%)` | Kartu sorotan, kartu bank oranye |

**Warna status (semantik)**

| Status | Teks/Ikon | Latar badge |
| --- | --- | --- |
| Success / Completed / Aktif | `#1FA971` | `#E6F6EE` |
| Danger / Pending (gagal) / Turun | `#E5484D` | `#FDECEC` |
| Warning / In Progress | `#F5A524` | `#FEF4E0` |
| Info | `#3B6FE0` | `#E8EFFD` |

### 2.3 Tipografi

| Peran | Halaman Publik | Dashboard |
| --- | --- | --- |
| Display / Judul | **Cormorant Garamond** (alt: Playfair Display) | **Inter** (alt: Plus Jakarta Sans) |
| Aksen script | **Pinyon Script** (alt: Allura, Mrs Saint Delafield) | – |
| Body / UI | **Inter** (alt: Jost) | **Inter** |
| Angka tabel/metrik | – | Inter dengan `font-variant-numeric: tabular-nums` |

**Skala – Halaman Publik**

| Style | Ukuran (desktop) | Line-height | Weight | Catatan |
| --- | --- | --- | --- | --- |
| Display | `clamp(44px, 6vw, 72px)` | 1.05 | 400 | Serif, letter-spacing `-0.01em` |
| Script accent | `clamp(48px, 6.5vw, 80px)` | 1 | 400 | Warna `copper-300`, boleh menimpa baris judul (overlap ringan) |
| H2 | `clamp(32px, 4vw, 44px)` | 1.12 | 400 | Serif |
| H3 | 24px | 1.25 | 400 | Serif |
| Eyebrow | 11–12px | 1.4 | 500 | Uppercase, tracking `0.22em`, warna copper |
| Nav / label tombol | 11–12px | 1 | 500 | Uppercase, tracking `0.12em` |
| Body L | 16px | 1.65 | 400 | |
| Body | 14–15px | 1.6 | 400 | |
| Caption | 12px | 1.5 | 400 | Jumlah foto, copyright |

**Skala – Dashboard**

| Style | Ukuran | Line-height | Weight |
| --- | --- | --- | --- |
| Page title | 32px | 40px | 600, tracking `-0.02em` |
| Card title | 20px | 28px | 600 |
| Metric XL | 32px | 40px | 600 |
| Metric L | 28px | 36px | 600 |
| Body | 14px | 20px | 400 |
| Label / table header | 13px | 18px | 500 |
| Caption / helper | 12px | 16px | 400 |

### 2.4 Spacing

Basis **4px**. Skala: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 120`.

| Konteks | Nilai |
| --- | --- |
| Padding seksi publik (vertikal) | 80–120px desktop, 56–72px mobile |
| Container publik | max-width `1200px`, padding sisi 24px (mobile) / 40px (desktop) |
| Gap grid kartu galeri | 16–20px |
| Padding kartu dashboard | 24px |
| Gap antar kartu dashboard | 16–20px |
| Padding panel dalam | 16px |

### 2.5 Radius

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--pub-radius-sm` | `2px` | Tombol, kartu galeri, input (kesan tegas dan editorial) |
| `--pub-radius-full` | `999px` | Avatar, ikon bulat, tombol play |
| `--dash-radius-shell` | `32px` | Kontainer utama dashboard |
| `--dash-radius-card` | `24px` | Kartu |
| `--dash-radius-inner` | `16px` | Panel dalam, kartu stat, input |
| `--dash-radius-btn` | `20px` | Tombol besar (Transfer/Request) |
| `--dash-radius-pill` | `999px` | Tab nav, badge, chip, search, filter |

### 2.6 Elevasi & Overlay

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--pub-overlay-hero` | `linear-gradient(90deg, rgba(10,9,8,.78) 0%, rgba(10,9,8,.35) 55%, rgba(10,9,8,0) 100%)` + gradien atas untuk navbar | Hero |
| `--pub-overlay-card` | `linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.78) 100%)` | Teks di atas kartu foto |
| `--dash-shadow-sm` | `0 1px 2px rgba(20,20,18,.04)` | Kartu (opsional, sangat tipis) |
| `--dash-shadow-pop` | `0 12px 32px rgba(20,20,18,.12)` | Dropdown, modal |

> Dashboard **tidak** memakai bayangan tebal; pemisahan area dibuat lewat selisih warna latar.

### 2.7 Ikonografi

- Gaya **line icon**, stroke 1.5px, sudut membulat, ukuran 20–24px (16–18px di tabel).
- Rekomendasi pustaka: **Lucide** atau Phosphor (Regular).
- Publik: ikon fitur diberi lingkaran/tanpa latar, warna `ink-900`; di footer warna putih redup.
- Dashboard: ikon sidebar 20px; aktif = dalam lingkaran hitam, ikon putih.

---

## 3. Layout & Grid

### Halaman Publik

- Hero **full-bleed**, tinggi minimal `min(100vh, 760px)`, navbar transparan di atas gambar.
- Grid konten 12 kolom, max `1200px`.
- Galeri unggulan: **5 kolom** (desktop) → 3 (tablet) → 2 (mobile, atau scroll horizontal). Rasio kartu **3:4**.
- Strip fitur: **4 kolom** dengan divider vertikal tipis; di mobile menjadi 2×2.
- Footer: **5 kolom** (brand, quick links, services, follow, connect) → 2 kolom → 1 kolom.
- Elemen dekoratif: teks vertikal sosial media di tepi kanan hero, ilustrasi botanikal garis tipis di seksi about.

### Dashboard

- **Shell**: kontainer putih besar (radius 32) di atas latar abu, margin sekitar 24–32px.
- **Sidebar ikon** (kiri, ±64px): kapsul-kapsul vertikal terpisah (tema, navigasi utama, bantuan/logout).
- **Topbar**: logo (kapsul kiri) · tab navigasi (kapsul tengah) · aksi (search, notifikasi, info) · profil (kapsul kanan).
- **Konten**: grid 12 kolom.
  - Kolom kiri (±4): saldo/wallet, batas bulanan, kartu.
  - Kolom tengah (±4): grid stat 2×2.
  - Kolom kanan (±4): grafik.
  - Baris bawah: tabel *Recent Activities* (lebar ±8 kolom, bersebelahan dengan kolom kiri).
- Breakpoint: `≥1280` penuh · `1024–1279` sidebar tetap, grid 2 kolom · `<1024` sidebar menjadi bottom bar / drawer, grid 1 kolom.

---

## 4. Komponen – Halaman Publik

### 4.1 Navbar

- Posisi absolut/fixed di atas hero, tinggi 72–80px, padding sisi 40px.
- Kiri: logo (ikon kamera outline + wordmark uppercase tracking lebar + sub-label kecil "PHOTOGRAPHY").
- Tengah: menu uppercase 11px; item aktif diberi **underline copper 2px** (lebar ±24px) di bawah teks; item dengan submenu memakai chevron kecil.
- Kanan: tombol **Outline** "Book a Session".
- Saat scroll: latar berubah menjadi `ink-950` dengan opasitas 90% + blur.

### 4.2 Tombol

| Varian | Latar | Teks | Border | Dipakai untuk |
| --- | --- | --- | --- | --- |
| **Primary** | `copper-500` | putih | – | CTA hero ("Book a Session →") |
| **Outline light** | transparan | putih | 1px putih 70% | Aksi sekunder di atas gelap |
| **Dark** | `ink-900` | putih | – | Aksi di atas latar terang ("View Full Portfolio →") |
| **Link + ikon play** | – | putih | – | "Watch Showreel" (lingkaran 40px outline + ikon play + sub-teks durasi) |

Spesifikasi: tinggi 44–48px, padding horizontal 24px, radius 2px, uppercase 11–12px tracking `0.12em`, ikon panah 16px di kanan dengan jarak 12px. Hover: primer → `copper-600`; outline → latar putih 10%.

### 4.3 Eyebrow + Judul Seksi

```
CAPTURING MOMENTS            ← eyebrow copper, uppercase
Turning Moments              ← serif display putih/ink
Into Timeless
Memories                     ← script copper-300, overlap baris sebelumnya
```

Urutan: eyebrow → judul → (script accent) → paragraf (maks 48 karakter per baris) → grup tombol (gap 16px).

### 4.4 Strip Fitur (Value Props)

- Latar `sand-100`, padding vertikal 28–32px.
- 4 item: ikon line 28px di kiri, judul 13px semibold, deskripsi 12px muted; divider vertikal `sand-200`.

### 4.5 Kartu Kategori Portfolio

- Rasio 3:4, radius 2px, gambar `object-fit: cover`.
- Overlay `--pub-overlay-card`; teks di kiri bawah: **nama kategori** (uppercase 11px tracking, putih) dan **jumlah foto** (12px, putih 75%).
- Hover: gambar `scale(1.04)` 600ms ease-out, overlay sedikit lebih gelap.

### 4.6 Seksi About + Testimoni (gelap)

- Latar `ink-900`, 3 zona: **testimoni** (kiri) · **foto fotografer** (tengah, potret cut-out/gradien menyatu dengan latar) · **about** (kanan).
- Testimoni: ikon kutip copper, teks serif 20px, 5 bintang copper, avatar bulat 32px + nama (uppercase 11px) + peran (12px muted), dot pagination (aktif = copper).
- About: eyebrow "ABOUT ME", sapaan serif 32px, script accent copper, paragraf muted, tombol **Primary** "More About Me".
- Divider vertikal tipis antar zona (`ink-800`).

### 4.6a CTA Band

- Latar `sand-100`. Ikon dalam **lingkaran hitam 72px** (ikon kalender putih) · judul serif 28px dua baris · divider vertikal · teks pendukung · tombol **Dark**.

### 4.7 Footer

- Latar `ink-950`, teks `white/70`, judul kolom uppercase 11px tracking putih.
- Kolom: Brand (logo + deskripsi 2–3 baris) · Quick Links · Services · Follow Me (ikon sosial + label) · Let's Connect (email, telepon, lokasi dengan ikon).
- Baris copyright di tengah, 12px, `white/50`, dipisah garis tipis.

### 4.8 Form (booking, kontak)

- Input tinggi 48px, radius 2px, border 1px `sand-200` (terang) / `ink-800` (gelap), fokus: border `copper-500` + ring `copper-500/25`.
- Label uppercase 11px tracking; error memakai `#C0453A` dengan pesan 12px di bawah input.

---

## 5. Komponen – Dashboard

### 5.1 Shell & Navigasi

**Topbar**

- Kapsul putih berisi tab; tab aktif = pill `--dash-ink` dengan teks putih, tab lain `--dash-text-secondary`. Tinggi tab 40px, padding horizontal 20px, radius pill.
- Aksi (search, notifikasi, info): tombol ikon bulat 40px di dalam satu kapsul. Notifikasi aktif menampilkan **dot oranye** 8px di pojok kanan atas ikon.
- Profil: kapsul dengan avatar 36px, nama (14px, 500) dan email terpotong (12px, secondary), chevron.

**Sidebar**

- Kapsul vertikal putih, lebar 56px, ikon 20px.
- Item aktif: lingkaran 40px `--dash-ink`, ikon putih. Hover: lingkaran `--dash-surface-muted`.
- Kelompok: (1) toggle tema sun/moon, (2) navigasi utama, (3) bantuan & logout di bawah.

### 5.2 Tombol

| Varian | Latar | Teks | Tinggi |
| --- | --- | --- | --- |
| **Primary** | `--dash-ink` | putih | 48px |
| **Secondary** | `--dash-surface-muted` | `--dash-ink` | 48px |
| **Ghost / Outline** | transparan, border `--dash-border` | `--dash-ink` | 40px |
| **Brand** | `--dash-brand-500` | putih | 48px (jarang, hanya aksi sorotan) |

Radius `--dash-radius-btn`/pill, ikon 18px di kiri dengan jarak 8px, font 14px/500. Dua tombol berdampingan (Transfer + Request) membagi lebar sama dan gap 12px.

### 5.3 Kartu

- Latar putih, radius 24px, padding 24px, tanpa border (atau border `--dash-border` bila kontras kurang).
- Header kartu: judul 20px/600 kiri, aksi (select/filter/search) kanan; subjudul 14px secondary di bawah judul.

### 5.4 Kartu Metrik (Stat Card)

- Grid 2×2, gap 12px, radius 20px, padding 20px, tinggi ±150px.
- Struktur: label 14px (kiri atas) · **ikon dalam lingkaran 36px** (kanan atas) · nilai 28–32px/600 · badge tren + "This month".
- **Varian sorotan:** latar `--dash-gradient-brand`, teks putih, ikon dalam lingkaran putih 20% opasitas, badge tren putih 20%. Hanya **satu** kartu sorotan per grup.
- **Varian standar:** latar `--dash-surface-muted`, ikon dalam lingkaran putih.

### 5.5 Badge Tren & Status

- **Badge tren**: pill, tinggi 22px, padding 8px, font 12px/500, ikon panah ↑/↓; hijau untuk naik, merah untuk turun.
- **Status tabel**: titik 8px berwarna + teks 14px (Completed = hijau, Pending = merah, In Progress = kuning).
- **Chip "Active"/"Inactive"**: teks 11–12px; Active hijau, Inactive merah; pada kartu bank memakai pill putih di atas latar kartu.

### 5.6 Tabel (Recent Activities)

- Header tabel: baris `--dash-surface-muted`, radius 16px di bagian atas, teks 13px/500 secondary.
- Baris: tinggi 56–64px, separator 1px `--dash-border`, checkbox kiri 20px (radius 6px; tercentang = hitam + centang putih).
- Kolom aktivitas: ikon/logo 24px + nama 14px/500.
- Baris terpilih: latar `--dash-surface-muted`.
- Kolom akhir: tombol menu `⋯` (ikon 20px).
- Toolbar di atas tabel: **search pill** (ikon + placeholder) dan tombol **Filter** (ikon filter di kanan), tinggi 44px.
- Angka rata kiri sejajar header; gunakan `tabular-nums`.

### 5.7 Grafik

- Tipe: **stacked bar**, 8 batang, radius atas 6px, gap antar batang ±20px.
- Seri 1 (Profit): `--dash-brand-500` dengan pola **garis diagonal** (hatching) agar kontras kuat.
- Seri 2 (Loss): `--dash-ink` solid.
- Grid horizontal putus-putus `#DADAD7`; label sumbu 12px `--dash-text-tertiary`.
- Latar area grafik: panel `--dash-surface-muted` radius 20px, padding 16px.
- Legenda di pojok kanan atas panel: kotak 8px + label 12px.
- > ⚠️ Pada referensi, kotak legenda "Profit" berwarna biru sedangkan batangnya oranye. Di implementasi, **samakan warna legenda dengan warna batang**.

### 5.8 Progress Bar (Monthly Spending Limit)

- Track: pola hatch abu muda, tinggi 12px, radius pill.
- Fill: `--dash-brand-500` solid, radius pill.
- Di bawah: kiri "`$1,400.00` *spent out of*" (nilai 13px/600 + label 12px), kanan nilai maksimum 13px/600.

### 5.9 Wallet & Kartu Bank

- **Wallet mini-card**: latar putih di dalam panel abu, radius 16px, padding 12px; bendera 20px + kode mata uang, menu `⋮`, nominal 16px/600, limit 11px secondary, status Active/Inactive 11px.
- **Kartu bank**: radius 20px, rasio ±1.6:1. Varian gelap (`#1F1F1D` dengan tekstur geometris halus) dan varian oranye (`--dash-gradient-brand`). Chip "Active" pill putih di kiri atas, ikon contactless, nomor kartu tersamar (`**** **** 6782`), EXP/CVV 12px putih.
- Carousel horizontal; kartu berikutnya terpotong di tepi sebagai petunjuk scroll.

### 5.10 Input & Select

- Tinggi 44–48px, latar `--dash-surface-muted`, tanpa border, radius 16px (atau pill untuk search), teks 14px.
- Fokus: ring 2px `--dash-ink` atau `--dash-brand-500` dengan offset 2px.
- Selector mata uang: pill kecil dengan bendera + kode + chevron, latar `--dash-surface-muted`.

### 5.11 Dark Mode (toggle sun/moon pada sidebar)

Pemetaan token yang disarankan:

| Token | Light | Dark |
| --- | --- | --- |
| `--dash-bg` | `#ECECEC` | `#0E0E0D` |
| `--dash-surface` | `#FFFFFF` | `#181816` |
| `--dash-surface-muted` | `#F4F4F3` | `#222220` |
| `--dash-border` | `#E8E8E6` | `#2D2D2A` |
| `--dash-ink` (teks) | `#1A1A18` | `#F5F5F3` |
| Tombol primer | latar hitam | latar putih, teks hitam |

Aksen oranye dan warna status tetap, namun naikkan sedikit kecerahan bila kontras kurang.

---

## 6. Motion

| Jenis | Durasi | Easing | Contoh |
| --- | --- | --- | --- |
| Micro-interaction (hover, press) | 150–200ms | `ease-out` | Tombol, ikon, baris tabel |
| Transisi panel/dropdown | 200–250ms | `cubic-bezier(.2,.8,.2,1)` | Menu profil, filter |
| Gambar publik (hover zoom) | 500–600ms | `ease-out` | Kartu portfolio |
| Reveal saat scroll (publik) | 600–800ms | `cubic-bezier(.16,1,.3,1)` | Fade-up 16–24px, stagger 80ms |
| Grafik (dashboard) | 600ms | `ease-out` | Batang tumbuh dari bawah |

Hormati `prefers-reduced-motion: reduce` → matikan zoom, parallax, dan stagger.

---

## 7. Aksesibilitas

- Kontras teks minimal **WCAG AA** (4.5:1 teks normal, 3:1 teks besar/ikon). Teks putih di atas foto **wajib** memakai overlay gradien.
- Tombol primer `copper-500` dengan teks putih berada di sekitar rasio 3.5:1 → gunakan teks ≥14px/500 atau gelapkan ke `copper-600` bila perlu AA penuh.
- Status tidak boleh hanya mengandalkan warna: selalu sertakan teks (Completed/Pending) dan ikon panah pada tren.
- Target sentuh minimal **44×44px**.
- Fokus terlihat jelas: `outline: 2px solid` (copper di publik, ink/oranye di dashboard) dengan offset 2px.
- Semua gambar portfolio memiliki `alt` deskriptif; ikon dekoratif `aria-hidden="true"`.
- Navigasi dashboard: tab dan sidebar harus dapat dijangkau keyboard; sidebar ikon wajib punya `aria-label`/tooltip.

---

## 8. Panduan Citra (Halaman Publik)

- Gaya foto: **golden hour, kontras hangat, kedalaman bidang tipis**; hindari foto datar berwarna dingin.
- Hero: subjek ditempatkan di **sisi kanan**, area kiri relatif gelap/kosong untuk teks.
- Kartu portfolio: potret vertikal, subjek di tengah atas supaya tidak tertutup label.
- Konsistensi grading: nuansa hangat (oranye-tembaga) pada highlight, hitam sedikit terangkat.
- Ukuran: sajikan `srcset` (640/960/1440/1920), format WebP/AVIF, `loading="lazy"` kecuali hero.

---

## 9. Do & Don't

| ✅ Do | ❌ Don't |
| --- | --- |
| Satu aksen warna per area (tembaga di publik, oranye di dashboard) | Mencampur tembaga dan oranye dalam satu layar |
| Serif untuk judul publik, sans untuk UI | Memakai font serif/script di dashboard |
| Batasi script accent maksimal **1 frasa per seksi** | Memakai script untuk paragraf atau label |
| Radius tegas 2px di publik, bulat besar di dashboard | Menukar karakter radius antar area |
| Satu kartu sorotan oranye per grup metrik | Mewarnai semua kartu dengan oranye |
| Pemisahan dashboard via perbedaan latar | Menambah bayangan tebal pada kartu |
| Angka besar + label kecil redup | Label dan nilai berukuran sama |

---

## 10. Implementasi

### 10.1 CSS Variables

```css
:root {
  /* ===== PUBLIK ===== */
  --pub-ink-950: #0E0D0C;
  --pub-ink-900: #161412;
  --pub-ink-800: #221F1C;
  --pub-sand-50: #FBFAF8;
  --pub-sand-100: #F5F2EE;
  --pub-sand-200: #E6E0D8;
  --pub-copper-300: #D3A883;
  --pub-copper-500: #B8855C;
  --pub-copper-600: #A2704A;
  --pub-text-on-dark: #FFFFFF;
  --pub-text-on-dark-muted: rgba(255, 255, 255, .72);
  --pub-text-on-light: #161412;
  --pub-text-on-light-muted: #6B645D;
  --pub-radius-sm: 2px;
  --pub-overlay-card: linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.78) 100%);

  --font-display: "Cormorant Garamond", "Playfair Display", Georgia, serif;
  --font-script: "Pinyon Script", "Allura", cursive;
  --font-sans: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;

  /* ===== DASHBOARD ===== */
  --dash-bg: #ECECEC;
  --dash-surface: #FFFFFF;
  --dash-surface-muted: #F4F4F3;
  --dash-border: #E8E8E6;
  --dash-ink: #1A1A18;
  --dash-text-secondary: #6E6E6A;
  --dash-text-tertiary: #9C9C97;
  --dash-brand-400: #F47B4F;
  --dash-brand-500: #F15A29;
  --dash-brand-600: #D94818;
  --dash-gradient-brand: linear-gradient(135deg, #F7773F 0%, #EE4F1F 100%);

  --dash-success: #1FA971;  --dash-success-bg: #E6F6EE;
  --dash-danger:  #E5484D;  --dash-danger-bg:  #FDECEC;
  --dash-warning: #F5A524;  --dash-warning-bg: #FEF4E0;
  --dash-info:    #3B6FE0;  --dash-info-bg:    #E8EFFD;

  --dash-radius-shell: 32px;
  --dash-radius-card: 24px;
  --dash-radius-btn: 20px;
  --dash-radius-inner: 16px;
  --dash-radius-pill: 999px;

  --dash-shadow-sm: 0 1px 2px rgba(20, 20, 18, .04);
  --dash-shadow-pop: 0 12px 32px rgba(20, 20, 18, .12);

  /* ===== SPACING (4px base) ===== */
  --space-1: 4px;  --space-2: 8px;  --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px; --space-20: 80px; --space-24: 96px;
}
```

### 10.2 Tailwind (`tailwind.config.js`)

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        pub: {
          ink: { 950: "#0E0D0C", 900: "#161412", 800: "#221F1C" },
          sand: { 50: "#FBFAF8", 100: "#F5F2EE", 200: "#E6E0D8" },
          copper: { 300: "#D3A883", 500: "#B8855C", 600: "#A2704A" },
        },
        dash: {
          bg: "#ECECEC",
          surface: "#FFFFFF",
          muted: "#F4F4F3",
          border: "#E8E8E6",
          ink: "#1A1A18",
          brand: { 400: "#F47B4F", 500: "#F15A29", 600: "#D94818" },
          success: "#1FA971",
          danger: "#E5484D",
          warning: "#F5A524",
          info: "#3B6FE0",
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', "Georgia", "serif"],
        script: ['"Pinyon Script"', "cursive"],
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        shell: "32px",
        card: "24px",
        btn: "20px",
        inner: "16px",
      },
      letterSpacing: {
        eyebrow: "0.22em",
        nav: "0.12em",
      },
    },
  },
};
```

### 10.3 Contoh Komponen

**Tombol publik (primary)**

```html
<a class="inline-flex items-center gap-3 h-12 px-6 rounded-[2px] bg-pub-copper-500
          text-white text-[11px] font-medium uppercase tracking-nav
          hover:bg-pub-copper-600 transition-colors">
  Book a Session <span aria-hidden="true">→</span>
</a>
```

**Kartu metrik dashboard (sorotan)**

```html
<article class="rounded-[20px] p-5 text-white"
         style="background: var(--dash-gradient-brand)">
  <div class="flex items-start justify-between">
    <span class="text-sm">Total Earnings</span>
    <span class="grid place-items-center size-9 rounded-full bg-white/20">…</span>
  </div>
  <p class="mt-6 text-[32px] leading-10 font-semibold tabular-nums">$950</p>
  <p class="mt-2 text-xs"><span class="rounded-full bg-white/20 px-2 py-0.5">↑ 7%</span> This month</p>
</article>
```

**Status tabel**

```html
<span class="inline-flex items-center gap-2 text-sm">
  <i class="size-2 rounded-full bg-dash-success"></i> Completed
</span>
```

---

## 11. Struktur Folder yang Disarankan

```
/styles
  tokens.css          ← semua CSS variables (bagian 10.1)
  public.css          ← gaya khusus halaman publik
  dashboard.css       ← gaya khusus dashboard
/components
  /public             ← Navbar, Hero, FeatureStrip, CategoryCard, Testimonial, CtaBand, Footer
  /dashboard          ← Shell, Sidebar, Topbar, StatCard, DataTable, BarChart, ProgressBar, BankCard
  /ui                 ← Button, Badge, Input, Avatar, Icon (dipakai bersama)
```

---

## 12. Checklist Review Desain

- [ ] Hanya memakai token (tanpa hex/px liar).
- [ ] Satu aksen warna per area.
- [ ] Judul publik serif; UI dan dashboard sans.
- [ ] Radius sesuai area (2px publik, besar di dashboard).
- [ ] Kontras teks lulus AA, termasuk teks di atas foto.
- [ ] Status tidak hanya dibedakan warna.
- [ ] Responsif diuji di 375 / 768 / 1024 / 1440.
- [ ] Dark mode dashboard diuji (jika diaktifkan).
- [ ] `prefers-reduced-motion` ditangani.
