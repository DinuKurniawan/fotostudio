# DESIGN-DASHBOARD.md – Design System Dashboard Admin

| | |
| --- | --- |
| **Produk** | Dashboard Admin Studio Foto |
| **Referensi visual** | Gambar 2 – *Finexy* (dashboard) |
| **Versi** | 1.0 |
| **Tanggal** | 30 November 2026 |
| **Dokumen terkait** | `DESIGN-PUBLIC.md`, `PRD.md` |
| **Menggantikan** | Bagian "Dashboard" pada `DESIGN-SYSTEM.md` |

> **Catatan akurasi:** nilai warna dan ukuran adalah estimasi dari gambar referensi. Rasio kontras adalah **perkiraan hitungan manual**; verifikasi dengan alat kontras sebelum rilis.
>
> **Adaptasi konteks:** referensi bertema fintech (wallet, transfer, kartu bank). Di dokumen ini seluruh komponen diadaptasi ke operasional studio foto: booking, jadwal, klien, galeri, pembayaran, dan konten.

---

## 1. Karakter & Prinsip

**Bersih, lembut, berlapis, fokus pada angka.** Ruang kerja yang tenang bagi tim studio untuk mengambil keputusan cepat.

### Pengguna

| Peran | Tugas utama di dashboard |
| --- | --- |
| Owner | Memantau pendapatan, mengatur harga/paket, mengelola tim |
| Staf/Admin | Membalas inquiry, mengonfirmasi booking, mengatur jadwal |
| Editor | Mengelola galeri, blog, testimoni, FAQ |

### Prinsip

1. **Berlapis, bukan berbayang.** Kedalaman dari selisih warna: latar abu → kontainer putih → panel abu muda. Bayangan hanya untuk elemen melayang.
2. **Angka adalah bintang.** Metrik besar dan tebal, label kecil dan redup.
3. **Oranye itu langka.** Aksen untuk satu kartu sorotan per grup, data grafik, progres, dan penanda penting. Bukan untuk hiasan.
4. **Hitam untuk aksi utama.** Tombol primer, tab aktif, ikon aktif.
5. **Status selalu terbaca tanpa warna.** Titik/ikon + teks.
6. **Cepat dipindai.** Tabel rapi, filter di atas, aksi massal terlihat saat ada seleksi.
7. **Aman dari salah klik.** Aksi destruktif butuh konfirmasi dan bisa dibatalkan bila memungkinkan.

---

## 2. Design Tokens

### 2.1 Warna – Mode Terang

**Permukaan & garis**

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--dash-bg` | `#ECECEC` | Latar halaman di luar shell |
| `--dash-surface` | `#FFFFFF` | Shell, kartu, tabel, modal |
| `--dash-surface-muted` | `#F4F4F3` | Panel dalam, kartu stat, input, header tabel, baris terpilih |
| `--dash-surface-sunken` | `#EAEAE8` | Track progress, area drop |
| `--dash-border` | `#E4E4E1` | Garis tipis, divider tabel |
| `--dash-border-strong` | `#B9B9B4` | Border kontrol interaktif (checkbox, input outline) |

**Teks**

| Token | Hex | Pemakaian | Kontras (perkiraan) |
| --- | --- | --- | --- |
| `--dash-ink` | `#1A1A18` | Judul, teks utama, tombol primer | ≈ 16:1 di putih |
| `--dash-text-secondary` | `#5E5E5A` | Label, subjudul, header tabel | ≈ 6:1 di putih, ≈ 5,4:1 di `surface-muted` |
| `--dash-text-tertiary` | `#76766F` | Sumbu grafik, placeholder, teks bantu | ≈ 4,5:1 di putih (**jangan** di `surface-muted`) |
| `--dash-text-on-brand` | `#FFFFFF` | Teks di atas oranye/hitam | – |

**Aksen oranye**

| Token | Hex | Pemakaian |
| --- | --- | --- |
| `--dash-brand-400` | `#F47B4F` | Ujung terang gradien, hover ringan |
| `--dash-brand-500` | `#F15A29` | **Isi grafis**: kartu sorotan, batang grafik, progres, titik notifikasi, logo |
| `--dash-brand-600` | `#D94818` | Ujung gelap gradien, hover/pressed |
| `--dash-brand-700` | `#C23E12` | **Teks/tautan oranye di latar terang** (≈ 5,3:1 di putih) |
| `--dash-brand-50` | `#FDEEE8` | Latar tint (drag-over, badge brand) |
| `--dash-gradient-brand` | `linear-gradient(135deg,#F7773F 0%,#E84E1E 100%)` | Kartu sorotan, kartu bank/kartu promo |

> Teks putih di atas `#F15A29` hanya sekitar **3,7:1**. Pada kartu sorotan: angka besar (≥24px, 600) memenuhi kriteria teks besar; label kecil gunakan 14px/600 dan hindari teks <14px di atas gradien.

**Status (titik/ikon vs teks vs latar)**

| Status | Titik/ikon | Teks | Latar badge |
| --- | --- | --- | --- |
| Success | `#1FA971` | `#12784B` | `#E6F6EE` |
| Danger | `#E5484D` | `#C4282D` | `#FDECEC` |
| Warning | `#F5A524` | `#9A6200` | `#FEF4E0` |
| Info | `#3B6FE0` | `#2F5BC4` | `#E8EFFD` |
| Neutral | `#9A9A95` | `#5E5E5A` | `#EFEFED` |

**Kategori layanan (kalender, grafik donut, chip)**

| Kategori | Warna | Tint | Inisial |
| --- | --- | --- | --- |
| Wedding & Pre-wedding | `#F15A29` | `#FDEEE8` | W |
| Graduation | `#3B6FE0` | `#E8EFFD` | G |
| Family & Maternity | `#1FA971` | `#E6F6EE` | F |
| Product & Commercial | `#7C5CE0` | `#EFEAFC` | P |
| Self-Photo Studio | `#D99A12` | `#FBF1D9` | S |

> Chip kategori selalu menampilkan **inisial atau ikon** selain warna.

### 2.2 Warna – Mode Gelap

| Token | Terang | Gelap |
| --- | --- | --- |
| `--dash-bg` | `#ECECEC` | `#0D0D0C` |
| `--dash-surface` | `#FFFFFF` | `#181816` |
| `--dash-surface-muted` | `#F4F4F3` | `#222220` |
| `--dash-surface-sunken` | `#EAEAE8` | `#2A2A27` |
| `--dash-border` | `#E4E4E1` | `#2E2E2B` |
| `--dash-border-strong` | `#B9B9B4` | `#5A5A55` |
| `--dash-ink` (teks) | `#1A1A18` | `#F4F4F2` |
| `--dash-text-secondary` | `#5E5E5A` | `#B4B4AE` |
| `--dash-text-tertiary` | `#76766F` | `#8F8F89` |
| Tombol primer | latar `#1A1A18`, teks putih | latar `#F4F4F2`, teks `#1A1A18` |
| `--dash-brand-700` (teks) | `#C23E12` | `#FF8A5E` |
| Status teks | varian gelap | varian terang: success `#4FD08F`, danger `#FF7A7E`, warning `#F7C15A`, info `#7FA4FF` |
| Latar badge | tint terang | warna status pada opasitas 16% |

Aturan: grafik oranye tetap `#F15A29`; seri hitam pada grafik berganti menjadi `#F4F4F2` (putih tulang). Mode ditentukan oleh pilihan pengguna, atau mengikuti sistem bila belum dipilih.

### 2.3 Tipografi

| Peran | Font |
| --- | --- |
| Semua UI | **Inter** (alt: Plus Jakarta Sans) – 400 / 500 / 600 |
| Angka (metrik, tabel, uang) | Inter + `font-variant-numeric: tabular-nums` |
| Kode/ID | Inter tabular, atau `ui-monospace` untuk kode teknis |

Dashboard **tidak memakai** serif dan script (itu karakter halaman publik).

| Style | Ukuran / LH | Weight | Tracking | Pemakaian |
| --- | --- | --- | --- | --- |
| Page title | 32 / 40 | 600 | −0.02em | Sapaan/judul halaman |
| Section title | 24 / 32 | 600 | −0.01em | Judul bagian panjang |
| Card title | 20 / 28 | 600 | −0.01em | Judul kartu |
| Metric XL | 32 / 40 | 600 | −0.02em | Saldo/pendapatan utama |
| Metric L | 28 / 36 | 600 | −0.02em | Kartu stat |
| Body | 14 / 20 | 400 | 0 | Teks umum |
| Body strong | 14 / 20 | 500 | 0 | Nama di tabel, tab |
| Label | 13 / 18 | 500 | 0 | Label form, header tabel |
| Caption | 12 / 16 | 400 | 0 | Bantuan, meta, sumbu grafik |
| Overline | 11 / 14 | 600 | 0.06em | Judul grup menu (uppercase, jarang) |

### 2.4 Spacing

Basis **4px**: `4 · 8 · 12 · 16 · 20 · 24 · 32 · 40 · 48 · 64`.

| Konteks | Nilai |
| --- | --- |
| Margin luar shell | 24px (≥1280) · 16px (<1280) · 0 (mobile, shell menjadi penuh) |
| Padding shell | 24px |
| Padding kartu | 24px (kecil: 20px) |
| Padding panel dalam | 16px |
| Gap antar kartu | 20px (rapat: 12px) |
| Gap form (antar field) | 20px |
| Jarak judul halaman → konten | 24px |

### 2.5 Radius

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--dash-radius-shell` | `32px` | Kontainer utama |
| `--dash-radius-card` | `24px` | Kartu |
| `--dash-radius-btn` | `20px` | Tombol besar (L) |
| `--dash-radius-inner` | `16px` | Panel dalam, input, header tabel, thumbnail |
| `--dash-radius-sm` | `10px` | Checkbox (6px), chip kecil, tooltip |
| `--dash-radius-pill` | `999px` | Tab, badge, chip, search, filter, tombol M/S |

### 2.6 Elevasi

| Token | Nilai | Pemakaian |
| --- | --- | --- |
| `--dash-shadow-sm` | `0 1px 2px rgba(20,20,18,.04)` | Kartu (opsional) |
| `--dash-shadow-pop` | `0 12px 32px rgba(20,20,18,.12)` | Dropdown, popover, tooltip |
| `--dash-shadow-modal` | `0 24px 64px rgba(20,20,18,.20)` | Modal, drawer |
| `--dash-scrim` | `rgba(14,14,12,.48)` | Latar belakang modal |

### 2.7 Pola Hatch (khas referensi)

```css
--dash-hatch-brand: repeating-linear-gradient(135deg, rgba(255,255,255,.55) 0 2px, transparent 2px 6px), var(--dash-brand-500);
--dash-hatch-muted: repeating-linear-gradient(135deg, #D4D4D0 0 2px, transparent 2px 6px);
```

Dipakai pada batang "profit/pendapatan" dan sisa track progress. Pola **tidak** dipakai di bawah teks.

### 2.8 Motion

| Jenis | Durasi | Easing |
| --- | --- | --- |
| Hover/tekan | 120–160ms | `cubic-bezier(.2,0,0,1)` |
| Dropdown, tooltip | 160–200ms | `cubic-bezier(.2,.8,.2,1)` |
| Modal/drawer | 220–280ms | `cubic-bezier(.16,1,.3,1)` |
| Grafik masuk | 600ms | `ease-out` (batang tumbuh dari bawah, stagger 30ms) |
| Hitung angka metrik | 600ms | `ease-out`, sekali saat tampil |
| Skeleton shimmer | 1.4s | linear, berulang |

Hormati `prefers-reduced-motion` (tanpa animasi grafik, counter, dan shimmer).

### 2.9 Z-index & Breakpoint

`base 0 · sticky-header 20 · sidebar 30 · dropdown 40 · drawer 50 · modal 60 · toast 70 · tooltip 80`

| Nama | Min-width | Perilaku |
| --- | --- | --- |
| `sm` | 640px | Konten 1 kolom, bottom nav |
| `md` | 768px | Grid 2 kolom |
| `lg` | 1024px | Sidebar ikon tampil, topbar penuh |
| `xl` | 1280px | Grid 12 kolom penuh |
| `2xl` | 1536px | Konten maks 1440px, di tengah |

### 2.10 Ikon

- Line icon stroke 1.5px, 20px (sidebar & tombol), 16–18px (tabel, badge), 24px (empty state 40–48px).
- Pustaka: Lucide/Phosphor Regular. Tombol ikon tanpa teks **wajib** `aria-label` + tooltip.

---

## 3. Layout & Shell

### 3.1 Anatomi

```
┌──────────────────────────────────────────────────────────────────┐  ← latar abu --dash-bg
│ ┌──────────────────────────────────────────────────────────────┐ │
│ │ [Logo]   (Overview)(Bookings)(Manage)(Calendar)(Clients)(Reports)   (🔍)(🔔)(ⓘ)  [Avatar Nama ▾] │ │ ← Topbar
│ │                                                              │ │
│ │ ┌──┐   Selamat pagi, Rani                  [+ Booking] [Invoice]│ │ ← Page header
│ │ │☀ │   Pantau jadwal, booking, dan pendapatan hari ini.       │ │
│ │ │🌙│                                                          │ │
│ │ ├──┤   ┌────────┐ ┌────────┐ ┌────────┐                      │ │
│ │ │▣ │   │ kartu  │ │ kartu  │ │ kartu  │   ← grid 12 kolom     │ │
│ │ │📅│   └────────┘ └────────┘ └────────┘                      │ │
│ │ │✉ │                                                          │ │
│ │ │…│                                                           │ │
│ │ ├──┤                                                          │ │
│ │ │? │                                                          │ │
│ │ │⎋ │                                                          │ │
│ │ └──┘                                                          │ │
│ └──────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────┘
```

| Bagian | Spesifikasi |
| --- | --- |
| **Shell** | Putih, radius 32px, padding 24px, tinggi min `100vh − 48px` |
| **Topbar** | Tinggi 56px. Tiga kapsul: (1) logo, (2) tab navigasi, (3) aksi + profil. Kapsul putih berlatar `surface-muted` di dalam shell putih atau sebaliknya; gap 12px |
| **Tab navigasi** | Tinggi 40px, padding X 20px, pill. Aktif: `--dash-ink` + teks putih; lain: teks `secondary`, hover `surface-muted` |
| **Aksi** | Tombol ikon bulat 40px (cari, notifikasi, info); titik oranye 8px di pojok kanan atas bila ada notifikasi baru |
| **Profil** | Kapsul: avatar 36px, nama (14/500) + email terpotong (12/secondary), chevron; menu: Profil, Preferensi, Keluar |
| **Sidebar** | Lebar 56px, tiga kapsul vertikal: (1) toggle tema (sun/moon), (2) navigasi, (3) bantuan & keluar. Ikon 20px, area klik 40px |
| **Item sidebar aktif** | Lingkaran 40px `--dash-ink`, ikon putih; hover lingkaran `surface-muted`; tooltip kanan 160ms |
| **Konten** | Grid 12 kolom, gap 20px, maks 1440px |

### 3.2 Pemetaan Navigasi

| Tab topbar | Sidebar (ikon) | Halaman |
| --- | --- | --- |
| Overview | Dashboard | Ringkasan |
| Bookings | Dokumen/Daftar | Daftar booking, detail, invoice |
| Manage | Layers | Portofolio, Layanan & Paket, Studio, Testimoni, Blog, FAQ, Karier |
| Calendar | Kalender | Jadwal & blokir tanggal |
| Clients | Pengguna | Klien, riwayat |
| Reports | Grafik | Laporan |
| – | Surat | Inbox pesan |
| – | Pengaturan | Pengaturan |

`Manage` membuka subnavigasi sebagai **segmented tabs** di bawah judul halaman (bukan dropdown tersembunyi).

### 3.3 Template Halaman

| Template | Struktur |
| --- | --- |
| **Dashboard** | Page header → grid kartu |
| **List** | Page header + aksi → toolbar (cari, filter, tampilan) → tabel/grid → paginasi |
| **Detail** | Breadcrumb + judul + status + aksi → 2 kolom (8/4): konten utama + sidebar info |
| **Form** | Judul + aksi sticky (Simpan/Batal) → kartu bagian (maks 720px bila 1 kolom) |
| **Settings** | Menu bagian kiri (240px) + konten kanan |

### 3.4 Responsif Shell

| Lebar | Perilaku |
| --- | --- |
| ≥1280 | Layout penuh seperti referensi |
| 1024–1279 | Sidebar tetap, grid jadi 8 kolom; kartu menyusun ulang 2 per baris |
| 768–1023 | Sidebar disembunyikan → tombol menu membuka drawer; topbar menampilkan tab dalam scroll-x |
| <768 | Shell tanpa radius/margin luar; **bottom navigation** 5 item (Overview, Bookings, Calendar, Inbox, Menu); topbar hanya logo + pencarian + profil; tabel menjadi **daftar kartu** |

---

## 4. Komponen

### 4.1 Tombol

| Varian | Latar | Teks | Border |
| --- | --- | --- | --- |
| Primary | `--dash-ink` | putih | – |
| Secondary | `--dash-surface-muted` | `--dash-ink` | – |
| Outline | transparan | `--dash-ink` | 1px `--dash-border-strong` |
| Brand | `--dash-brand-600` | putih (≥14px/600) | – |
| Danger | `#C4282D` | putih | – |
| Ghost | transparan | `--dash-ink` | – (hover: `surface-muted`) |

| Ukuran | Tinggi | Padding X | Radius | Font |
| --- | --- | --- | --- | --- |
| L | 48px | 24px | 20px | 14/500 |
| M (default) | 40px | 16px | pill | 14/500 |
| S | 32px | 12px | pill | 13/500 |
| Icon | 40/32px | – | bulat | – |

Pasangan tombol sejajar (mis. "Buat Invoice" + "Tambah Booking") membagi lebar sama dan gap 12px. State: hover (primer `#2C2C29`), fokus (ring 2px `--dash-ink`, offset 2px; di dark: putih), pressed (skala 0.98), disabled (opasitas 45%), loading (spinner + teks tetap, lebar tetap).

### 4.2 Input & Kontrol Formulir

| Elemen | Spesifikasi |
| --- | --- |
| Input/Select | Tinggi 44px, latar `surface-muted`, tanpa border, radius 16px, padding X 16px, teks 14px |
| Label | 13/500, jarak 6px ke input, `aria-required` + tanda `*` bila wajib |
| Helper | 12px `text-secondary` di bawah input |
| Hover | Latar `#EEEEEC` |
| Fokus | Ring 2px `--dash-ink` offset 2px (tanpa mengubah layout) |
| Error | Ring/border 1.5px `#E5484D`, ikon ⚠ + pesan `#C4282D` 12px |
| Disabled | Opasitas 50%, kursor `not-allowed` |
| Search | Pill 44px, ikon kiri, placeholder "Cari booking, klien…", `⌘K` hint di kanan (desktop) |
| Select mata uang/kecil | Pill 32px, bendera/ikon + kode + chevron |
| Checkbox | 20px, radius 6px, border strong; tercentang = `--dash-ink` + centang putih; indeterminate = strip |
| Radio | 20px bulat, titik tengah `--dash-ink` |
| Switch | 44×24px, aktif = `--dash-ink` (bukan oranye), knob putih |
| Date picker | Popover dengan kalender (sel 36px), rentang cepat (Hari ini, 7 hari, Bulan ini, Kustom) |
| Textarea | Min 112px, resize vertikal |
| Number/Rupiah | Prefix "Rp", rata kanan, `tabular-nums`, format otomatis `1.500.000` |
| Tag input | Chip pill + input; hapus dengan `Backspace` |

### 4.3 Kartu

- Latar putih, radius 24px, padding 24px, tanpa border (di dark: border `--dash-border`).
- Header: judul 20/600 kiri, aksi kanan (select, filter, "Lihat semua →" tautan `brand-700`); subjudul 14 secondary di bawah judul.
- Kartu dapat memiliki **panel dalam** (`surface-muted`, radius 16, padding 16).

### 4.4 Kartu Metrik (Stat Card)

```
┌───────────────────────┐
│ Total Earnings    (💰) │   label 14 | ikon dalam lingkaran 36px
│                        │
│ Rp 18.450.000          │   Metric L 28/600
│ [↑ 7%] Bulan ini       │   badge tren + keterangan 12px
└───────────────────────┘
```

- Grid 2×2, gap 12px, tinggi ±150px, padding 20px, radius 20px.
- **Sorotan:** `--dash-gradient-brand`, teks putih, ikon dalam lingkaran putih 20%, badge putih 20%. **Maksimal satu per grup.**
- **Standar:** `surface-muted`, ikon dalam lingkaran putih.
- Klik kartu membuka halaman rinci terkait (seluruh kartu adalah tautan; fokus terlihat).
- State loading: skeleton untuk angka dan badge. State kosong: "–" bukan "0" bila data belum ada.
- Kartu yang disembunyikan karena peran: **tidak dirender** (bukan placeholder kosong).

### 4.5 Badge Tren, Status, dan Chip

| Komponen | Spesifikasi |
| --- | --- |
| Badge tren | Pill 22px, padding X 8px, 12/500; ↑ hijau (`#12784B` di `#E6F6EE`), ↓ merah (`#C4282D` di `#FDECEC`), netral untuk 0%. Perhatikan: ↓ tidak selalu buruk (mis. pengeluaran turun); atur semantik `positiveIsGood` per metrik |
| Status tabel | Titik 8px (warna status) + teks 14px (`--dash-ink`); **bukan** hanya warna |
| Badge status (detail) | Pill 24px, titik + teks 12/500 pada latar tint |
| Chip kategori | Pill 28px, tint kategori + inisial bulat 16px + nama 12/500 |
| Chip filter aktif | Pill 32px `surface-muted` + teks + `×` untuk hapus |
| Chip "Active/Inactive" | 11–12px, hijau/merah; di atas kartu berwarna memakai pill putih |

**Pemetaan status booking**

| Status | Titik | Makna |
| --- | --- | --- |
| Pending | Kuning | Menunggu konfirmasi/DP |
| Confirmed | Biru | Jadwal terkunci |
| In Progress | Oranye | Sesi/pekerjaan edit berjalan |
| Completed | Hijau | Selesai & lunas |
| Cancelled / Rejected | Merah | Dibatalkan/ditolak |
| Refunded | Abu | Dana dikembalikan |

**Status pembayaran:** Belum bayar (merah) · DP dibayar (kuning) · Lunas (hijau) · Refund (abu).

### 4.6 Tabel Data

| Properti | Nilai |
| --- | --- |
| Wadah | Kartu putih radius 24px, tabel di dalam border 1px `--dash-border` radius 20px, overflow hidden |
| Header | Tinggi 44px, latar `surface-muted`, teks 13/500 `secondary`; sticky di bawah topbar saat scroll |
| Baris | 60px (nyaman) / 48px (rapat) – toggle densitas, separator 1px `--dash-border` |
| Sel | Padding X 16px; teks 14px; teks panjang dipotong dengan tooltip |
| Checkbox | Kolom pertama 48px; header: pilih semua (halaman ini) |
| Hover baris | Latar `#FAFAF9` |
| Baris terpilih | Latar `surface-muted` |
| Kolom uang | Rata kanan, `tabular-nums`, header juga rata kanan |
| Kolom aksi | Tombol `⋯` 32px → menu (Lihat, Edit, Konfirmasi, Batalkan…) |
| Urut | Klik header: ikon panah; `aria-sort` |
| Baris dapat diklik | Seluruh baris membuka detail (kecuali sel interaktif) |

**Toolbar di atas tabel:** pencarian pill (lebar fleksibel) · tombol Filter (pill + ikon + jumlah filter aktif) · urut · toggle densitas · ekspor. Saat ada baris terpilih, toolbar berubah menjadi **bar aksi massal** (hitam, putih): "3 dipilih · Ubah status · Ekspor · Hapus · ✕".

**Filter:** popover (lebar 360px) berisi grup (Status, Layanan, Tanggal, Pembayaran) + tombol "Terapkan" dan "Reset"; hasil tampil sebagai chip di bawah toolbar.

**Footer:** "Menampilkan 1–10 dari 248" · pilih jumlah per halaman (10/25/50) · pagination (tombol 36px bulat, aktif `--dash-ink`).

**Mobile:** setiap baris menjadi kartu (judul = nama/ID, sub = layanan, status badge kanan atas, tanggal & harga di bawah, `⋯`).

**State:** loading (8 skeleton baris) · kosong (lihat 4.17) · error (pesan + "Coba lagi") · tidak ada hasil filter ("Tidak ada booking yang cocok. Reset filter").

### 4.7 Grafik

| Aturan | Nilai |
| --- | --- |
| Wadah | Panel `surface-muted` radius 20px, padding 16px di dalam kartu |
| Grid | Horizontal putus-putus `#D6D6D2`, tanpa garis vertikal |
| Sumbu | 12px `text-tertiary`, label Y di kiri (10k, 20k…), X di bawah |
| Bar | Radius atas 6px, gap ±20px, stacked |
| Seri 1 (Pendapatan) | `--dash-hatch-brand` |
| Seri 2 (Pengeluaran) | `--dash-ink` (dark: `#F4F4F2`) |
| Legenda | Kanan atas, kotak 8px + label 12px; **warna legenda harus sama dengan seri** (di referensi legenda "Profit" biru padahal batang oranye, jangan ditiru) |
| Tooltip | Pill gelap radius 12, nilai tabular, memuat bulan + kedua seri |
| Donut (kategori) | 5 warna kategori, ketebalan 16px, angka total di tengah, legenda daftar dengan persen |
| Line (tren) | Garis 2px, area gradien 12% → 0, titik hanya saat hover |
| Aksesibilitas | `role="img"` + ringkasan teks; tabel data alternatif dapat dibuka ("Lihat data") |
| Kosong | "Belum ada data untuk periode ini" + ikon grafik |
| Rentang | Select pill: 30 hari, 3 bulan, 12 bulan, kustom |

### 4.8 Progress Bar (Target Bulanan)

- Track: `--dash-hatch-muted` di `surface-sunken`, tinggi 12px, radius pill.
- Fill: `--dash-brand-500`, radius pill, animasi lebar 600ms.
- Di bawah: kiri "**Rp 14.000.000** dari" (13/600 + 12 secondary), kanan target "Rp 55.000.000" (13/600).
- Melewati 100%: fill berubah `success`, label "Target tercapai 🎉" (teks, bukan hanya warna).
- `role="progressbar"` + `aria-valuenow/min/max`.

### 4.9 Kartu "Sesi Mendatang" (pengganti Wallet)

- Panel `surface-muted` berisi 3 mini-card putih (radius 16, padding 12).
- Mini-card: chip kategori · jam (16/600) · nama klien · lokasi/ruang (11 secondary) · status.
- Klik membuka detail booking; tautan "Lihat kalender →".

### 4.10 Kartu "Pengingat / To-do" (pengganti My Cards)

- Daftar 4–5 item: ikon status, teks ("Balas inquiry Dina (>24 jam)"), tenggat, tombol aksi kecil.
- Item mendesak (jatuh tempo/lewat) memakai titik `danger` + label "Terlambat".
- Kartu visual (varian gelap/oranye ala kartu bank) dapat dipakai sebagai **kartu promosi internal** (mis. "Target bulan ini"), bukan data finansial sensitif.

### 4.11 Dropdown, Menu, Popover

- Panel putih radius 16px, `--dash-shadow-pop`, padding 8px, item 40px radius 10px, hover `surface-muted`.
- Item destruktif berwarna `#C4282D` dengan pemisah di atasnya.
- Navigasi keyboard: panah, `Enter`, `Esc`, ketik untuk lompat; `aria-haspopup`.

### 4.12 Modal & Drawer

| Jenis | Pemakaian | Spesifikasi |
| --- | --- | --- |
| Modal sedang | Konfirmasi, form pendek | 480–560px, radius 24px, padding 24px, scrim `--dash-scrim` |
| Modal konfirmasi destruktif | Hapus, batalkan | 420px, ikon danger 40px, ringkas dampak, tombol "Batal" (outline) + "Hapus" (danger) |
| Drawer kanan | Detail cepat, edit cepat | 480px (lebar 640px untuk detail), tinggi penuh, header sticky, footer aksi sticky |
| Bottom sheet | Mobile | Handle 36×4px, radius atas 24px |

Aturan: focus trap, `Esc` menutup (kecuali ada perubahan belum disimpan → konfirmasi), fokus kembali ke pemicu, scroll body terkunci.

### 4.13 Toast & Banner

- **Toast:** kanan-bawah, pill/kartu radius 16, ikon status + teks 14px + aksi opsional ("Urungkan"), 5 detik (pesan error tidak otomatis hilang), `role="status"` (`alert` untuk error).
- **Banner inline:** di atas konten halaman, radius 16, tint status, ikon + judul + deskripsi + aksi; dapat ditutup bila tidak kritis.

### 4.14 Tab & Segmented Control

- **Tab navigasi atas:** lihat 3.1 (pill hitam aktif).
- **Segmented (sub-halaman, tampilan):** wadah `surface-muted` pill, item 36px, aktif = putih + `--dash-shadow-sm` + teks `--dash-ink`; dipakai untuk "Bulan/Minggu/Hari", "Tabel/Grid", subnavigasi Manage.
- **Tab konten (dalam kartu):** teks 14/500 dengan indikator bawah 2px `--dash-ink`.

### 4.15 Avatar & Profil

- Ukuran 24/32/36/48/80px, bulat. Fallback inisial di latar tint (deterministik dari nama). Grup avatar bertumpuk (−8px) dengan "+3".

### 4.16 Notifikasi

- Panel dropdown 380px dari ikon lonceng: tab (Semua · Belum dibaca), item 72px (ikon tipe, judul 14/500, waktu relatif 12px, titik biru belum dibaca), aksi "Tandai semua dibaca", tautan "Pengaturan notifikasi".
- Tipe: booking baru, pembayaran masuk, pesan baru, jadwal besok, pengingat lewat tenggat.

### 4.17 Empty State, Skeleton, Error

| State | Spesifikasi |
| --- | --- |
| Empty | Ikon line 48px di lingkaran `surface-muted` 80px, judul 16/600, 1 kalimat, 1 tombol (primer) |
| Skeleton | Bentuk sama dengan konten, `surface-muted` + shimmer; tidak menampilkan angka palsu |
| Error | Ikon ⚠, penjelasan manusiawi, "Coba lagi"; kode galat di baris kecil untuk dukungan |
| 403 | "Kamu tidak punya akses ke halaman ini." + tombol kembali + hubungi Owner |

### 4.18 Upload & Pengelola Foto

**Dropzone:** dashed 1.5px `--dash-border-strong`, radius 20, latar `surface-muted`, ikon unggah 32px, "Tarik foto ke sini atau **pilih file**", batas "JPG/PNG/WebP · maks 25 MB per foto". *Drag-over:* border `--dash-brand-500`, latar `--dash-brand-50`.

**Item unggahan:** thumbnail 48px, nama, ukuran, progress bar 4px (oranye), status (Mengunggah / Memproses / Selesai / Gagal + "Coba lagi"), tombol batal. Mendukung antrean banyak berkas dan unggah paralel (maks 3).

**Grid foto (galeri):**

- Kolom 6 (≥1280) / 4 / 3 / 2; thumbnail 1:1 radius 16.
- Overlay saat hover/seleksi: checkbox kiri atas (selalu tampil saat mode seleksi), handle drag kiri bawah, menu `⋯` kanan atas.
- Penanda: **Sampul** (badge hitam pill), **Alt text kosong** (titik `warning` + tooltip "Alt text belum diisi"), **Sedang diproses** (shimmer).
- Drag-and-drop urutan dengan indikator garis oranye; alternatif keyboard (pindah dengan tombol "Naikkan/Turunkan" di menu).
- Panel samping detail foto (drawer): pratinjau, alt text, caption, kategori, tanda sampul, hapus.

### 4.19 Rich Text Editor (Blog, deskripsi)

- Toolbar pill di atas (Heading, Bold, Italic, List, Quote, Link, Gambar, Galeri, Callout), area tulis putih lebar baca 680px, kartu samping (240px) berisi status, jadwal terbit, kategori, tag, gambar sampul, SEO (judul/meta/slug) dengan penghitung karakter dan pratinjau hasil Google.
- Simpan otomatis tiap 10 detik + indikator "Tersimpan 10:42".

### 4.20 Timeline Riwayat

- Garis vertikal 1px `--dash-border`, titik 10px (warna status), isi: aksi (14/500), pelaku (12 secondary), waktu relatif (12), catatan opsional (panel `surface-muted`).
- Dipakai pada detail booking dan audit log.

### 4.21 Kalender (Jadwal)

```
┌──────────────────────────────────────────────────────────────┐
│ ‹ Desember 2026 ›  [Hari ini]   (Bulan|Minggu|Hari|Agenda)   │
│ Kategori: (W)(G)(F)(P)(S)   Ruang: [Semua ▾]   [+ Blokir]    │
├───┬───┬───┬───┬───┬───┬───┤
│Sen│Sel│Rab│Kam│Jum│Sab│Min│
│   │ 1 │ 2 │ 3 │ 4 │ 5 │ 6 │
│   │▌10:00 Dina – Grad │   │   ← event chip
│   │▒▒▒▒ libur ▒▒▒▒    │   ← blokir (hatch)
```

| Elemen | Spesifikasi |
| --- | --- |
| Sel bulan | Min-tinggi 120px, border 1px `--dash-border`, hari ini = angka dalam lingkaran `--dash-ink` |
| Event chip | Tinggi 24px, bar kiri 3px warna kategori, latar tint, teks 12/500 "10:00 · Nama" (potong, tooltip penuh) |
| >3 event | "+2 lagi" → popover daftar hari |
| Blokir | Pola `--dash-hatch-muted`, label alasan |
| Tampilan minggu/hari | Sumbu waktu 60px per jam (default 08.00–20.00), blok event tinggi sesuai durasi, garis "sekarang" oranye 2px |
| Konflik | Dua event bertumpuk berdampingan; konflik nyata (ruang sama) diberi ikon ⚠ merah |
| Interaksi | Klik slot kosong → drawer "Tambah booking"; klik event → drawer detail; seret untuk jadwal ulang (dengan modal konfirmasi + kirim email klien opsional) |
| Mobile | Default tampilan Agenda (daftar per hari); kalender bulan sebagai pemilih tanggal di atas |

---

## 5. Spesifikasi Per Layar

### 5.1 Login `/login`

- Latar `--dash-bg`, kartu 440px di tengah (radius 32px, padding 40px): logo, judul "Masuk" (32/600), email, kata sandi (toggle lihat), "Ingat saya", "Lupa kata sandi?", tombol primer L penuh lebar.
- Error generik ("Email atau kata sandi salah"), tanpa membocorkan akun. Setelah 5 percobaan: lockout dengan pesan dan hitung mundur. 2FA: input 6 digit terpisah dengan auto-advance.

### 5.2 Overview `/`

```
Selamat pagi, Rani                                [+ Booking] [Buat Invoice]
Pantau jadwal, booking, dan pendapatan hari ini.

┌ Pendapatan bulan ini ──┐ ┌ Stat 2×2 ─────────┐ ┌ Pendapatan vs Pengeluaran ┐
│ Rp 68.950.000  ↑5%     │ │[Booking][Pendapat.]│ │   stacked bar 8 bulan      │
│ [Buat Booking][Invoice]│ │[Inquiry ][Konversi]│ │                            │
│ Sesi mendatang (3)     │ └────────────────────┘ └────────────────────────────┘
├ Target bulanan ────────┤ ┌ Booking Terbaru ─────────────────────────────────┐
│ ▓▓▓▓░░░░ 25%           │ │ [Cari] [Filter]                                  │
├ Pengingat ─────────────┤ │ ☐ BKG-000076 Wedding … Rp… ● Completed 17 Nov     │
│ • Balas inquiry Dina   │ │ ☐ BKG-000075 …                                   │
└────────────────────────┘ └──────────────────────────────────────────────────┘
```

- Kolom: kiri 4 · tengah 4 · kanan 4; baris bawah: Target & Pengingat (4) + Booking Terbaru (8).
- Kartu stat: Total Booking (sorotan oranye), Pendapatan, Inquiry Baru, Tingkat Konversi.
- Peran **Staf**: kartu uang diganti "Sesi hari ini" dan "Belum dibalas".
- Data tersegarkan saat halaman dibuka; ikon refresh dengan "Diperbarui 2 menit lalu".

### 5.3 Daftar Booking `/bookings`

- Page header: judul "Booking" + hitungan + tombol "+ Booking Baru" (primer M).
- Segmented status di atas toolbar: Semua · Pending (12) · Confirmed · In Progress · Completed · Cancelled (dengan jumlah).
- Tabel kolom: ☐ · ID · Layanan/Paket (ikon kategori + nama) · Klien (avatar + nama) · Tanggal Sesi · Nilai · Pembayaran · Status · ⋯.
- Aksi massal: ubah status, kirim pengingat, ekspor CSV.

### 5.4 Detail Booking `/bookings/[id]`

```
‹ Booking  /  BKG-000076          [● Pending]   [Tolak] [Konfirmasi ▸]
┌ Ringkasan ───────────────────────┐ ┌ Pembayaran ──────────────┐
│ Layanan, paket, tanggal, ruang   │ │ Total   Rp 3.500.000     │
│ lokasi, jumlah orang, catatan    │ │ DP      Rp 1.050.000 ✔   │
├ Klien ───────────────────────────┤ │ Sisa    Rp 2.450.000     │
│ Dina A. · 0812… · email          │ │ [Catat Pembayaran]       │
├ Add-on ──────────────────────────┤ │ [Buat Invoice]           │
├ Riwayat (timeline) ──────────────┤ ├ Berkas ──────────────────┤
│ • Booking dibuat – Dina …        │ │ invoice.pdf, kontrak.pdf │
│ • DP dibayar – sistem …          │ └──────────────────────────┘
└──────────────────────────────────┘
```

- Grid 8/4; judul memuat ID + badge status; aksi utama berubah sesuai status (Pending → Konfirmasi; Confirmed → Mulai/Selesai).
- Catatan internal: textarea + daftar catatan (tidak terlihat klien).
- Setiap aksi yang memicu email menampilkan **pratinjau email** sebelum dikirim.

### 5.5 Form Booking Manual

- Drawer atau halaman: pilih klien (cari/buat baru) → layanan & paket → tanggal/jam (kalender dengan slot yang sama seperti situs publik, plus opsi "abaikan batas lead time" untuk Owner) → harga (otomatis, dapat diubah dengan alasan) → catatan → status awal.
- Cek bentrok real-time; bentrok memblokir tombol Simpan dan menampilkan sumbernya.

### 5.6 Kalender `/calendar`

- Lihat 4.21. Toolbar sticky; panel kanan opsional (detail hari terpilih) pada ≥1280.

### 5.7 Klien `/clients`, `/clients/[id]`

- Daftar: avatar + nama, kontak, jumlah booking, total nilai, kontak terakhir, tag; filter tag/sumber.
- Detail: header profil (avatar 80px, nama, kontak cepat WhatsApp/email, tag) + tab (Ringkasan · Booking · Pembayaran · Pesan · Catatan), kartu statistik klien (total belanja, jumlah sesi, rata-rata).
- Aksi "Anonimkan/hapus data" di zona bahaya (bagian bawah, kartu bergaris merah, wajib konfirmasi dengan mengetik nama).

### 5.8 Inbox `/inbox`

- 3 panel (≥1280): daftar pesan (360px) · isi pesan · info klien. Tablet: 2 panel. Mobile: daftar → detail.
- Item daftar: avatar, nama, subjek (14/500 bila belum dibaca), cuplikan, waktu, titik biru; tab Baru · Dibalas · Arsip.
- Aksi: Balas (editor ringan + template), "Jadikan booking", "Jadikan klien", Arsipkan.
- Penanda "Belum dibalas >24 jam" dengan badge `warning`.

### 5.9 Manage – Portofolio

- Segmented: **Kategori · Galeri · Foto**.
- Daftar galeri sebagai grid kartu (sampul 4:3, judul, kategori, jumlah foto, status Draft/Terbit, tanggal).
- Editor galeri: kolom kiri (8) = dropzone + grid foto; kolom kanan (4) = pengaturan (judul, slug, kategori, deskripsi, sampul, izin publikasi klien ✔, status/jadwal terbit) + checklist kesiapan ("12 foto belum punya alt text").
- Terbitkan hanya aktif bila: ≥1 foto, sampul dipilih, alt text terisi.

### 5.10 Manage – Layanan & Paket

- Daftar kategori (accordion) → paket (baris/kartu: nama, harga, durasi, file edit, cetak, kostum, status aktif switch, urutan drag).
- Form paket (drawer 640px): info dasar, harga & promo (periode), fasilitas (daftar dinamis + toggle tersedia), batas orang, DP (% atau nominal), add-on yang boleh dipilih, pratinjau kartu paket di kanan.

### 5.11 Manage – Studio & Fasilitas

- Tab: Ruang · Tema Set · Properti · Peralatan.
- Ruang: kartu foto + ukuran, kapasitas, jam, switch "Dapat dipesan"; terhubung ke ketersediaan kalender.
- Tema/Properti/Peralatan: tabel dengan thumbnail, nama, tag, status stok/ketersediaan.

### 5.12 Manage – Testimoni & Klien Brand

- Tab: Ulasan · Logo Klien · Studi Kasus.
- Ulasan: tabel (nama, rating bintang, kutipan terpotong, sumber, status Pending/Tampil/Sembunyi); drawer moderasi dengan pratinjau kartu publik dan switch "Tampilkan di Beranda".
- Logo klien: grid unggah (SVG/PNG transparan) + urutan drag.

### 5.13 Manage – Blog

- Daftar: tabel (sampul kecil, judul, kategori, penulis, status Draft/Terjadwal/Terbit, tanggal, tampilan). Editor: lihat 4.19.

### 5.14 Manage – FAQ & Syarat

- FAQ: kategori + daftar pertanyaan dengan drag urutan, editor inline (pertanyaan, jawaban rich-text ringkas), switch tampil.
- Dokumen hukum (S&K, Privasi): editor + riwayat versi + "Terakhir diperbarui" otomatis + diff antar versi (P2).

### 5.15 Manage – Karier

- Tab: **Lowongan · Pelamar**.
- Lowongan: tabel (posisi, tipe, lokasi, tutup, jumlah pelamar, status). Pelamar: papan **Kanban** per tahap (Berkas → Tes → Wawancara → Penawaran → Ditolak) atau tabel; kartu pelamar berisi nama, posisi, tautan portofolio, unduh CV, catatan.

### 5.16 Pembayaran & Invoice

- Daftar invoice (nomor, booking, klien, total, dibayar, sisa, jatuh tempo, status) dengan badge "Terlambat" untuk lewat tenggat.
- Dialog "Catat Pembayaran": jumlah (Rupiah), metode, tanggal, bukti (unggah), catatan; menampilkan sisa tagihan setelah pencatatan.
- Pratinjau invoice PDF di drawer; aksi: Unduh, Kirim email, Tandai lunas, Void.

### 5.17 Reports `/reports`

- Filter global sticky (rentang tanggal, layanan, ruang). Kartu ringkas → grafik pendapatan (bar), tren booking (line), distribusi kategori (donut), tabel paket terlaris, sumber inquiry (bar horizontal).
- Ekspor CSV/PDF di kanan atas. Tabel laporan angka rata kanan, baris total tebal.

### 5.18 Pengaturan `/settings`

- Menu kiri (240px): Profil Bisnis · Booking & Jadwal · Email & Template · Pembayaran · Pengguna & Peran · Notifikasi · Integrasi · Keamanan · Tampilan.
- **Pengguna & Peran:** tabel pengguna (avatar, nama, email, peran, status, login terakhir), tombol "Undang", modal peran dengan matriks izin (baris fitur × kolom peran, checkbox).
- **Template email:** daftar template → editor dengan variabel `{{nama_klien}}`, `{{kode_booking}}`, `{{tanggal}}` + pratinjau dan "Kirim tes ke saya".
- Form pengaturan: tombol "Simpan perubahan" sticky di bawah, aktif hanya saat ada perubahan; peringatan saat meninggalkan halaman.

### 5.19 Layar Sistem

- **404/403/500:** kartu tengah dengan ikon, pesan, tombol "Kembali ke Overview".
- **Sesi habis:** modal "Sesi berakhir, masuk kembali" tanpa kehilangan draf formulir (disimpan lokal).

---

## 6. Peran & Tampilan

| Fitur | Owner | Staf | Editor |
| --- | --- | --- | --- |
| Overview (angka uang) | ✔ | ✖ (diganti ringkasan operasional) | ✖ |
| Booking, Kalender, Klien, Inbox | ✔ | ✔ | ✖ |
| Pembayaran & Invoice | ✔ | Lihat + catat | ✖ |
| Laporan | ✔ | ✖ | ✖ |
| Portofolio, Blog, Testimoni, FAQ | ✔ | Lihat | ✔ |
| Layanan & Harga | ✔ | Lihat | ✖ |
| Karier & Pelamar | ✔ | ✔ | ✖ |
| Pengguna & Peran, Integrasi | ✔ | ✖ | ✖ |

Aturan UI:

- Menu/halaman yang tidak boleh diakses **disembunyikan**; aksi yang tidak diizinkan pada halaman yang boleh dilihat dibuat *disabled* dengan tooltip alasan.
- Otorisasi tetap diterapkan di server; UI hanyalah cermin.

---

## 7. Pola Interaksi

| Pola | Aturan |
| --- | --- |
| **Simpan** | Form panjang: tombol sticky + simpan otomatis draf bila relevan. Form pendek: simpan eksplisit. Setelah sukses: toast "Perubahan disimpan". |
| **Hapus** | Konfirmasi modal; item kecil boleh "Urungkan" 8 detik via toast. Data penting: ketik nama/kata "HAPUS". |
| **Validasi** | Inline saat blur dan submit; ringkasan error di atas form panjang; fokus ke error pertama. |
| **Perubahan belum disimpan** | Titik oranye di tombol Simpan + konfirmasi saat navigasi keluar. |
| **Loading** | Skeleton untuk konten, spinner di tombol untuk aksi; jangan memblokir seluruh layar. |
| **Update optimistis** | Untuk toggle/urutan; rollback + toast error bila gagal. |
| **Pencarian global** | `⌘K` / `Ctrl+K` membuka palet perintah (cari booking, klien, halaman, aksi cepat) – P2. |
| **Shortcut** | `G` lalu `B` ke Booking, `G` lalu `C` ke Kalender, `N` booking baru, `/` fokus cari, `?` bantuan – P2. |
| **Realtime** | Booking baru/pesan baru memunculkan toast + titik notifikasi tanpa memuat ulang halaman; gunakan polling 60 detik bila WebSocket belum ada. |
| **Format** | Rupiah `Rp 1.500.000`, tanggal `17 Nov 2026`, jam 24 jam `14.30`, zona WIB; tanggal relatif ("2 jam lalu") dengan tooltip tanggal lengkap. |

### Microcopy (Bahasa Indonesia)

| Konteks | Teks |
| --- | --- |
| Sapaan | "Selamat pagi, Rani" (pagi 05–10, siang 11–14, sore 15–17, malam 18–04) |
| Konfirmasi hapus | "Hapus galeri 'Wedding Dina'? 24 foto akan ikut terhapus. Tindakan ini tidak dapat dibatalkan." |
| Toast sukses | "Booking BKG-000076 dikonfirmasi. Email dikirim ke Dina." |
| Toast error | "Gagal menyimpan. Periksa koneksi lalu coba lagi." |
| Kosong (booking) | "Belum ada booking. Booking dari situs akan muncul di sini." |
| Bentrok jadwal | "Slot ini bertabrakan dengan BKG-000071 (10.00–11.30, Studio A)." |
| Tidak ada akses | "Kamu tidak punya akses ke halaman ini. Hubungi Owner untuk meminta izin." |

---

## 8. Aksesibilitas (WCAG 2.1 AA)

- Kontras teks ≥4,5:1 (UI ≥3:1). Gunakan token teks status (bukan warna titik) untuk teks; `--dash-brand-700` untuk teks/tautan oranye.
- Semua kontrol dapat dijangkau keyboard; urutan tab mengikuti urutan visual; fokus selalu terlihat (ring 2px).
- Landmark: `header` (topbar), `nav` (tab & sidebar, label berbeda), `main`, `aside` (panel samping); tautan "Lewati ke konten utama".
- Tabel memakai `<table>` semantik, `scope`, `aria-sort`; seleksi massal diumumkan ("3 baris dipilih").
- Ikon-saja: `aria-label`; status: teks + titik; grafik: ringkasan teks + tabel data alternatif.
- Modal/drawer: `role="dialog"`, `aria-modal`, label, focus trap, `Esc`.
- Drag-and-drop **selalu** punya alternatif keyboard (menu "Pindahkan ke…", tombol naik/turun).
- Toast `aria-live` (polite; assertive untuk error); jangan hilang terlalu cepat bagi pembaca layar (≥5 detik, dapat dijeda saat hover/fokus).
- Target sentuh ≥40px (≥44px di mobile); jangan hanya mengandalkan hover.
- Hormati `prefers-reduced-motion` dan `prefers-color-scheme`; zoom 200% tanpa kehilangan fungsi.

---

## 9. Implementasi

### 9.1 CSS Variables

```css
:root {
  /* Permukaan */
  --dash-bg:#ECECEC; --dash-surface:#FFFFFF; --dash-surface-muted:#F4F4F3; --dash-surface-sunken:#EAEAE8;
  --dash-border:#E4E4E1; --dash-border-strong:#B9B9B4;
  /* Teks */
  --dash-ink:#1A1A18; --dash-text-secondary:#5E5E5A; --dash-text-tertiary:#76766F; --dash-text-on-brand:#FFFFFF;
  /* Brand */
  --dash-brand-50:#FDEEE8; --dash-brand-400:#F47B4F; --dash-brand-500:#F15A29;
  --dash-brand-600:#D94818; --dash-brand-700:#C23E12;
  --dash-gradient-brand:linear-gradient(135deg,#F7773F 0%,#E84E1E 100%);
  /* Status: titik | teks | latar */
  --dash-success:#1FA971; --dash-success-text:#12784B; --dash-success-bg:#E6F6EE;
  --dash-danger:#E5484D;  --dash-danger-text:#C4282D;  --dash-danger-bg:#FDECEC;
  --dash-warning:#F5A524; --dash-warning-text:#9A6200; --dash-warning-bg:#FEF4E0;
  --dash-info:#3B6FE0;    --dash-info-text:#2F5BC4;    --dash-info-bg:#E8EFFD;
  /* Kategori */
  --cat-wedding:#F15A29; --cat-graduation:#3B6FE0; --cat-family:#1FA971; --cat-product:#7C5CE0; --cat-selfphoto:#D99A12;
  /* Bentuk */
  --dash-radius-shell:32px; --dash-radius-card:24px; --dash-radius-btn:20px;
  --dash-radius-inner:16px; --dash-radius-sm:10px; --dash-radius-pill:999px;
  /* Elevasi */
  --dash-shadow-sm:0 1px 2px rgba(20,20,18,.04);
  --dash-shadow-pop:0 12px 32px rgba(20,20,18,.12);
  --dash-shadow-modal:0 24px 64px rgba(20,20,18,.20);
  --dash-scrim:rgba(14,14,12,.48);
  /* Pola */
  --dash-hatch-brand:repeating-linear-gradient(135deg,rgba(255,255,255,.55) 0 2px,transparent 2px 6px),var(--dash-brand-500);
  --dash-hatch-muted:repeating-linear-gradient(135deg,#D4D4D0 0 2px,transparent 2px 6px);
  /* Font */
  --font-sans:"Inter",system-ui,"Segoe UI",sans-serif;
}

[data-theme="dark"] {
  --dash-bg:#0D0D0C; --dash-surface:#181816; --dash-surface-muted:#222220; --dash-surface-sunken:#2A2A27;
  --dash-border:#2E2E2B; --dash-border-strong:#5A5A55;
  --dash-ink:#F4F4F2; --dash-text-secondary:#B4B4AE; --dash-text-tertiary:#8F8F89;
  --dash-brand-700:#FF8A5E;
  --dash-success-text:#4FD08F; --dash-danger-text:#FF7A7E; --dash-warning-text:#F7C15A; --dash-info-text:#7FA4FF;
  --dash-success-bg:rgba(31,169,113,.16); --dash-danger-bg:rgba(229,72,77,.16);
  --dash-warning-bg:rgba(245,165,36,.16); --dash-info-bg:rgba(59,111,224,.16);
  --dash-shadow-pop:0 12px 32px rgba(0,0,0,.5);
  --dash-hatch-muted:repeating-linear-gradient(135deg,#3A3A36 0 2px,transparent 2px 6px);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) { /* salin nilai [data-theme="dark"] */ }
}
@media (prefers-reduced-motion: reduce) {
  *,*::before,*::after { animation-duration:.01ms !important; transition-duration:.01ms !important; }
}

.tabular { font-variant-numeric: tabular-nums; }
:where(a,button,input,select,textarea,[tabindex]):focus-visible {
  outline:2px solid var(--dash-ink); outline-offset:2px;
}
```

### 9.2 Tailwind

```js
// tailwind.config.js (extend)
colors: {
  dash: {
    bg:"var(--dash-bg)", surface:"var(--dash-surface)", muted:"var(--dash-surface-muted)",
    sunken:"var(--dash-surface-sunken)", border:"var(--dash-border)", ink:"var(--dash-ink)",
    secondary:"var(--dash-text-secondary)", tertiary:"var(--dash-text-tertiary)",
    brand:{ 50:"var(--dash-brand-50)", 400:"#F47B4F", 500:"#F15A29", 600:"#D94818", 700:"var(--dash-brand-700)" },
    success:"var(--dash-success)", danger:"var(--dash-danger)", warning:"var(--dash-warning)", info:"var(--dash-info)",
  },
},
borderRadius: { shell:"32px", card:"24px", btn:"20px", inner:"16px", sm2:"10px" },
boxShadow: { pop:"var(--dash-shadow-pop)", modal:"var(--dash-shadow-modal)" },
fontFamily: { sans:["Inter","system-ui","sans-serif"] },
```

### 9.3 Contoh Komponen

```html
<!-- Kartu metrik (sorotan) -->
<article class="rounded-[20px] p-5 text-white" style="background:var(--dash-gradient-brand)">
  <div class="flex items-start justify-between">
    <span class="text-sm font-semibold">Total Booking</span>
    <span class="grid size-9 place-items-center rounded-full bg-white/20" aria-hidden="true">…</span>
  </div>
  <p class="mt-6 text-[28px] leading-9 font-semibold tracking-tight tabular-nums">48</p>
  <p class="mt-2 text-xs"><span class="rounded-full bg-white/20 px-2 py-0.5">↑ 7%</span> Bulan ini</p>
</article>

<!-- Status di tabel -->
<span class="inline-flex items-center gap-2 text-sm text-dash-ink">
  <i class="size-2 rounded-full" style="background:var(--dash-success)"></i> Completed
</span>

<!-- Tab navigasi aktif -->
<a aria-current="page" class="h-10 px-5 rounded-full bg-dash-ink text-white text-sm font-medium inline-flex items-center">Overview</a>
```

### 9.4 Struktur Komponen yang Disarankan

```
/components/dashboard
  /shell     Shell, Topbar, Sidebar, BottomNav, PageHeader
  /data      DataTable, Toolbar, FilterPopover, BulkBar, Pagination, StatusBadge, TrendBadge
  /cards     Card, StatCard, UpcomingSessions, TodoList, ProgressCard
  /charts    BarChart, DonutChart, LineChart, ChartLegend
  /calendar  CalendarView, EventChip, BlockedRange
  /media     Dropzone, UploadItem, PhotoGrid, PhotoDrawer
  /forms     Field, Input, Select, DatePicker, RupiahInput, Switch, RichText
  /overlay   Modal, Drawer, Menu, Toast, Tooltip, ConfirmDialog
  /feedback  EmptyState, Skeleton, ErrorState, Banner
```

---

## 10. Checklist Review

- [ ] Hanya satu kartu sorotan oranye per grup; oranye tidak dipakai untuk hiasan.
- [ ] Semua warna dari token; mode terang dan gelap diuji.
- [ ] Status dibedakan titik/ikon + teks; teks status memakai token teks, bukan warna titik.
- [ ] Legenda grafik cocok dengan warna seri; ada ringkasan teks/tabel alternatif.
- [ ] Tabel: header sticky, aksi massal, state loading/kosong/error/tanpa hasil.
- [ ] Kolom uang rata kanan, `tabular-nums`, format Rupiah konsisten.
- [ ] Aksi destruktif ada konfirmasi (dan "Urungkan" bila mungkin).
- [ ] Drag-and-drop punya alternatif keyboard.
- [ ] Peran: menu tersembunyi, aksi *disabled* + tooltip, otorisasi di server.
- [ ] Bentrok jadwal terdeteksi dan dijelaskan sumbernya.
- [ ] Uji di 1440 / 1024 / 768 / 390px; tabel menjadi kartu di mobile.
- [ ] Fokus terlihat, urutan tab logis, `prefers-reduced-motion` ditangani.
