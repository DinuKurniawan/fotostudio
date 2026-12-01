# PRD – Website Fotografi & Dashboard Admin

| | |
| --- | --- |
| **Nama produk (sementara)** | Lenscraft Photography Platform |
| **Versi dokumen** | 0.1 (Draft) |
| **Tanggal** | 27 November 2026 |
| **Dokumen terkait** | [`DESIGN-SYSTEM.md`](./DESIGN-SYSTEM.md) |
| **Status** | Draft untuk review |

---

## 1. Ringkasan Eksekutif

Platform web untuk sebuah studio/fotografer profesional yang terdiri dari dua bagian:

1. **Situs Publik** – etalase portofolio yang elegan, sekaligus mesin akuisisi klien lewat alur **pemesanan sesi (booking)**.
2. **Dashboard Admin** – ruang kerja internal untuk mengelola booking, klien, galeri, jadwal, pembayaran, dan konten.

Tujuan utamanya: mengubah pengunjung menjadi klien yang memesan sesi, lalu memudahkan fotografer mengelola seluruh siklus kerja (inquiry → booking → sesi → pengiriman foto → pembayaran) dalam satu tempat.

---

## 2. Asumsi

PRD ini disusun dari dua gambar referensi desain. Karena brief tertulis belum ada, hal-hal berikut diasumsikan dan **perlu dikonfirmasi**:

| # | Asumsi | Dasar |
| --- | --- | --- |
| A1 | Produk adalah situs **satu fotografer/studio** (bukan marketplace multi-fotografer). | Referensi publik: "Hi, I'm Alex". |
| A2 | Kategori layanan: Weddings, Portraits, Landscapes, Maternity, Events (+ Commercial). | Galeri & footer pada referensi. |
| A3 | Menu publik: Home, About, Portfolio, Services, Blog, Contact, dengan CTA "Book a Session". | Navbar referensi. |
| A4 | Dashboard hanya diakses **tim internal** (Owner & Staf), bukan klien, pada rilis awal. | Referensi dashboard bersifat admin. |
| A5 | Pembayaran: DP (deposit) online, pelunasan bisa online/manual. Mata uang default **IDR**, dapat dikonfigurasi. | Tab "Price" & status pada tabel referensi. |
| A6 | Satu bahasa pada MVP (Bahasa Indonesia atau Inggris, ditentukan Owner); struktur siap multi-bahasa. | – |
| A7 | Konten dashboard pada referensi (wallet, kartu bank, transfer) **diadaptasi** menjadi konteks studio fotografi, bukan fitur fintech. | Referensi dashboard bertema finansial. |

---

## 3. Latar Belakang & Masalah

**Masalah pada fotografer/studio kecil–menengah:**

- Inquiry masuk dari banyak kanal (Instagram DM, WhatsApp, email) sehingga mudah terlewat.
- Jadwal sesi sering bentrok karena dicatat manual.
- Portofolio tersebar di media sosial, tanpa kontrol tampilan dan tanpa SEO.
- Penagihan DP/pelunasan tidak terlacak rapi.
- Tidak ada gambaran bisnis bulanan (pendapatan, jumlah sesi, kategori terlaris).

**Peluang:** situs sinematik yang kuat secara visual + alur booking terstruktur + dashboard sederhana dapat meningkatkan konversi inquiry dan menghemat waktu administrasi.

---

## 4. Tujuan & Metrik Keberhasilan

### 4.1 Tujuan Produk

| # | Tujuan |
| --- | --- |
| G1 | Menampilkan portofolio dengan kualitas visual premium dan waktu muat cepat. |
| G2 | Meningkatkan jumlah booking yang masuk lewat situs. |
| G3 | Mengurangi pekerjaan administratif manual fotografer. |
| G4 | Memberi visibilitas bisnis (pendapatan, booking, kategori) dalam satu dashboard. |

### 4.2 Metrik (target 3 bulan setelah rilis, dapat disesuaikan)

| Metrik | Target |
| --- | --- |
| Konversi pengunjung → pengisi form booking | ≥ 3% |
| Booking yang selesai dikonfirmasi dalam < 24 jam | ≥ 80% |
| Double-booking (jadwal bentrok) | 0 |
| LCP halaman Home (4G, mobile) | ≤ 2,5 detik |
| Skor Lighthouse (Performance/SEO/Accessibility) | ≥ 90 / ≥ 95 / ≥ 90 |
| Waktu rata-rata admin memproses 1 booking | ≤ 2 menit |
| Penggunaan dashboard oleh tim | ≥ 4 hari/minggu |

---

## 5. Persona

| Persona | Deskripsi | Kebutuhan utama |
| --- | --- | --- |
| **Calon Klien (Pengunjung)** – Jessica, 28, calon pengantin | Mencari fotografer lewat Google/Instagram, menilai dari tampilan dan testimoni, mayoritas memakai ponsel. | Melihat contoh karya relevan, memahami paket & harga, memesan dengan mudah, merasa yakin. |
| **Owner/Fotografer** – Alex | Pemilik studio, memotret dan mengelola bisnis sendiri. | Kontrol penuh konten, melihat jadwal & pendapatan, tidak ribet. |
| **Staf/Admin** – Rani | Asisten yang membalas inquiry dan menjadwalkan sesi. | Inbox terpusat, kalender, status booking jelas, hak akses terbatas. |
| **Editor** (opsional) | Mengunggah dan menata foto/blog. | Manajemen galeri & konten tanpa akses ke data keuangan. |

---

## 6. Ruang Lingkup

### 6.1 In-Scope (MVP)

- Situs publik: Home, About, Portfolio (kategori + detail galeri), Services & paket, Blog, Contact, Booking, Testimoni.
- Alur booking dengan pengecekan ketersediaan tanggal.
- Notifikasi email (dan opsional WhatsApp link) untuk klien & admin.
- Dashboard: Overview, Bookings, Kalender, Klien, Portfolio/Galeri, Layanan & Paket, Testimoni, Blog, Pesan masuk, Laporan dasar, Pengaturan, Manajemen pengguna & peran.
- Pencatatan pembayaran (DP/pelunasan) dan pembuatan invoice PDF.
- SEO dasar, analytics, tema sesuai `DESIGN-SYSTEM.md`.

### 6.2 Out-of-Scope (MVP)

- Portal klien (login klien, galeri privat/proofing, download foto resolusi tinggi) → **Fase 2**.
- Penjualan print/produk fisik, e-commerce → Fase 3.
- Aplikasi mobile native.
- Marketplace multi-fotografer.
- Pembukuan akuntansi lengkap (pajak, neraca).
- Editing foto di dalam platform.

### 6.3 Fase Rilis

| Fase | Isi |
| --- | --- |
| **MVP (v1.0)** | Semua pada 6.1 |
| **v1.5** | Pembayaran online penuh (payment gateway), pengingat otomatis, kupon/promo |
| **v2.0** | Portal klien: galeri privat, proofing/favorit, unduh foto, tanda tangan kontrak digital |
| **v3.0** | Penjualan print/album, multi-bahasa penuh, multi-fotografer |

---

## 7. Perjalanan Pengguna (User Journey)

**Klien:**
`Menemukan situs (Google/IG)` → `Melihat hero & portofolio` → `Membuka kategori yang relevan` → `Membaca layanan & testimoni` → `Klik "Book a Session"` → `Pilih layanan, tanggal, isi data` → `Bayar DP (opsional) / kirim permintaan` → `Terima email konfirmasi` → `Admin mengonfirmasi` → `Sesi` → `Pelunasan`.

**Admin:**
`Notifikasi booking baru` → `Tinjau di dashboard` → `Konfirmasi / tolak / ajukan jadwal lain` → `Tanggal terkunci di kalender` → `Lacak pembayaran` → `Tandai selesai` → `Lihat laporan`.

---

## 8. Kebutuhan Fungsional – Situs Publik

Prioritas: **P0** = wajib MVP · **P1** = penting, MVP bila memungkinkan · **P2** = setelah MVP.

### 8.1 Navigasi & Global

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| PUB-01 | Navbar transparan di atas hero, berubah solid saat scroll; item aktif diberi underline aksen. | P0 |
| PUB-02 | Tombol "Book a Session" selalu terlihat di navbar (desktop) dan sticky CTA (mobile). | P0 |
| PUB-03 | Menu *Portfolio* dan *Services* memiliki submenu kategori/layanan. | P1 |
| PUB-04 | Tautan sosial (Instagram, Facebook, Pinterest, YouTube) pada hero (vertikal) dan footer. | P0 |
| PUB-05 | Footer berisi brand, quick links, layanan, sosial, dan kontak. | P0 |
| PUB-06 | Halaman 404 dan halaman error bermerek. | P1 |

### 8.2 Home

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| HOME-01 | **Hero** full-bleed: eyebrow, judul serif + script accent, deskripsi, tombol "Book a Session" & "View Portfolio". | P0 |
| HOME-02 | Tautan "Watch Showreel" membuka modal video (durasi ditampilkan). | P1 |
| HOME-03 | **Strip nilai jual** 4 poin (kualitas, pengalaman personal, kenangan abadi, dipercaya ratusan klien); teks dapat diubah dari dashboard. | P0 |
| HOME-04 | **Featured Work**: 5 kartu kategori dengan jumlah foto (dihitung otomatis) dan tombol "View Full Portfolio". | P0 |
| HOME-05 | **Testimoni + About singkat**: carousel testimoni (nama, peran, bintang, avatar), foto & sapaan fotografer, tombol "More About Me". | P0 |
| HOME-06 | **CTA band** "Let's Capture Your Special Moments" menuju booking. | P0 |
| HOME-07 | Seluruh konten Home dapat diubah dari dashboard (judul hero, gambar, urutan kategori unggulan). | P1 |

### 8.3 About

| ID | Kebutuhan | Prioritas |
|---|---|---|
| ABT-01 | Halaman profil fotografer: cerita, filosofi, foto, pencapaian/pers, CTA booking. | P0 |

### 8.4 Portfolio

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| PRT-01 | Halaman daftar semua kategori dan filter per kategori. | P0 |
| PRT-02 | Halaman galeri per kategori/proyek (grid masonry) dengan lightbox, navigasi keyboard, dan swipe. | P0 |
| PRT-03 | Gambar responsif (`srcset`), lazy-load, format WebP/AVIF, placeholder blur. | P0 |
| PRT-04 | URL dapat dibagikan per kategori/proyek, dengan Open Graph image. | P1 |
| PRT-05 | Tombol "Book this style" pada halaman galeri yang membawa kategori terpilih ke form booking. | P1 |

### 8.5 Services & Paket

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| SRV-01 | Daftar layanan (Wedding, Portrait, Event, Maternity, Landscape, Commercial) dengan deskripsi dan foto unggulan. | P0 |
| SRV-02 | Per layanan: paket (nama, harga mulai dari, durasi, jumlah foto, inklusi, add-on). | P0 |
| SRV-03 | Tampilan harga dapat disembunyikan ("Hubungi untuk harga") per paket. | P1 |
| SRV-04 | FAQ per layanan (accordion). | P1 |

### 8.6 Booking

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| BKG-01 | Form multi-langkah: **(1)** layanan & paket → **(2)** tanggal & waktu → **(3)** data diri & detail acara → **(4)** ringkasan & konfirmasi. | P0 |
| BKG-02 | Kalender hanya menampilkan tanggal/slot yang tersedia; tanggal yang sudah terisi atau diblokir tidak dapat dipilih. | P0 |
| BKG-03 | Validasi sisi klien dan server (nama, email, telepon, tanggal masa depan, lokasi). | P0 |
| BKG-04 | Setelah submit: halaman sukses + email konfirmasi berisi ID booking dan ringkasan. | P0 |
| BKG-05 | Status awal booking = **Pending** hingga dikonfirmasi admin. | P0 |
| BKG-06 | Proteksi spam (honeypot + reCAPTCHA/Turnstile) dan rate limit. | P0 |
| BKG-07 | Pembayaran DP online lewat payment gateway; status berubah otomatis via webhook. | P1 (v1.5 bila tidak masuk MVP) |
| BKG-08 | Opsi "Tanya dulu" via WhatsApp/email dengan pesan terisi otomatis. | P1 |
| BKG-09 | Klien dapat melihat/membatalkan/menjadwal ulang booking lewat tautan unik di email. | P2 |

**Kriteria penerimaan (BKG-01 s.d. BKG-05):**

- Klien dapat menyelesaikan booking dalam ≤ 4 langkah dan ≤ 3 menit di ponsel.
- Dua klien tidak dapat memesan slot yang sama (dijamin di level database).
- Booking berhasil muncul di dashboard < 5 detik setelah submit dan memicu notifikasi admin.

### 8.7 Blog

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| BLG-01 | Daftar artikel (kategori, tag, pencarian, paginasi). | P1 |
| BLG-02 | Halaman artikel: judul, hero image, konten kaya, estimasi waktu baca, artikel terkait, CTA booking. | P1 |
| BLG-03 | Metadata SEO per artikel, sitemap otomatis, RSS. | P1 |

### 8.8 Contact

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| CTC-01 | Form kontak (nama, email, subjek, pesan) masuk ke Inbox dashboard. | P0 |
| CTC-02 | Menampilkan email, telepon, lokasi, jam respons, peta (opsional). | P0 |

### 8.9 Kebutuhan Lintas Halaman

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| X-01 | Responsif penuh (≥ 360px sampai 1920px). | P0 |
| X-02 | Metadata SEO, Open Graph, structured data (`LocalBusiness`, `Review`, `ImageObject`). | P0 |
| X-03 | Persetujuan cookie dan pengaturan analytics sesuai regulasi privasi. | P0 |
| X-04 | Pengaturan situs (logo, kontak, sosial, SEO default) dikelola dari dashboard. | P1 |

---

## 9. Kebutuhan Fungsional – Dashboard Admin

### 9.1 Struktur Navigasi

Mengikuti pola referensi (tab atas + sidebar ikon). Pemetaan ke konteks studio:

| Tab atas (referensi) | Menjadi | Isi |
| --- | --- | --- |
| Overview | **Overview** | Ringkasan bisnis |
| Activity | **Bookings** | Semua booking & aktivitas |
| Manage | **Manage** | Portfolio, Layanan, Testimoni, Blog, Halaman |
| Program | **Calendar** | Jadwal sesi & blokir tanggal |
| Account | **Clients** | Data klien & riwayat |
| Reports | **Reports** | Laporan pendapatan & performa |

| Ikon sidebar | Fungsi |
| --- | --- |
| Dashboard | Overview |
| Kalender | Calendar |
| Surat | Inbox (pesan masuk) |
| Dokumen | Invoice & kontrak |
| Pengguna | Klien & tim |
| Layers | Konten (Portfolio/Blog) |
| Pengaturan | Settings |
| Bantuan / Logout | Dukungan, keluar |

### 9.2 Autentikasi & Peran

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| ADM-01 | Login email + kata sandi, lupa/reset kata sandi, sesi aman. | P0 |
| ADM-02 | **2FA** (TOTP) opsional untuk Owner. | P1 |
| ADM-03 | Peran: **Owner** (semua akses), **Staf** (booking, klien, kalender, inbox), **Editor** (konten saja). | P0 |
| ADM-04 | Owner dapat mengundang, menonaktifkan, dan mengubah peran pengguna. | P0 |
| ADM-05 | Log aktivitas (siapa mengubah apa & kapan) untuk entitas penting. | P1 |
| ADM-06 | Toggle tema terang/gelap, preferensi tersimpan per pengguna. | P1 |

### 9.3 Overview

Disesuaikan dari layout referensi:

| Komponen referensi | Komponen Overview studio |
| --- | --- |
| Sapaan "Good morning, {nama}" | Sapaan dinamis sesuai waktu + ringkasan "x sesi hari ini". |
| Total Balance + Transfer/Request | **Pendapatan bulan ini** + tombol "Buat Booking" & "Buat Invoice". |
| Wallets (USD/EUR/GBP) | **Sesi mendatang** (3 terdekat: klien, jenis, tanggal, lokasi). |
| 4 kartu metrik (1 kartu oranye) | **Total Booking**, **Pendapatan**, **Inquiry Baru**, **Tingkat Konversi** – masing-masing dengan tren vs bulan lalu. |
| Grafik Profit & Loss | **Pendapatan vs Pengeluaran** per bulan (stacked bar) dengan rentang waktu dapat dipilih. |
| Monthly Spending Limit | **Target pendapatan bulanan** (progress bar). |
| My Cards | **Pengingat/To-do** (pelunasan jatuh tempo, balas inquiry > 24 jam, kontrak belum ditandatangani). |
| Recent Activities | **Booking terbaru** (ID, layanan, klien, nilai, status, tanggal), dengan search & filter. |

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| OVW-01 | Semua kartu & grafik di atas tampil sesuai peran (Staf tidak melihat angka pendapatan, kecuali diizinkan Owner). | P0 |
| OVW-02 | Tren dihitung terhadap periode sebelumnya, ditampilkan sebagai badge ↑/↓ hijau/merah. | P0 |
| OVW-03 | Data diperbarui saat halaman dibuka dan dapat di-refresh manual. | P0 |
| OVW-04 | Pilihan rentang (Bulan ini, 3 bulan, 12 bulan, kustom). | P1 |

### 9.4 Bookings

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| BKM-01 | Tabel booking: ID (`BKG-000123`), layanan/paket, klien, tanggal sesi, nilai, status pembayaran, status booking, menu aksi. | P0 |
| BKM-02 | Cari (nama, ID, email), filter (status, layanan, tanggal, pembayaran), urut, paginasi. | P0 |
| BKM-03 | Seleksi massal (checkbox): ubah status, ekspor CSV. | P1 |
| BKM-04 | Detail booking: data klien, detail acara, catatan internal, riwayat status, pembayaran, berkas, linimasa. | P0 |
| BKM-05 | Aksi: **Konfirmasi**, **Tolak**, **Jadwal ulang**, **Batalkan**, **Tandai selesai**; setiap aksi memicu email ke klien (template dapat diubah). | P0 |
| BKM-06 | Buat booking manual (untuk inquiry dari WhatsApp/telepon). | P0 |
| BKM-07 | Cegah bentrok jadwal: peringatan jelas saat memilih slot yang terisi/diblokir. | P0 |
| BKM-08 | Catatan internal dengan @mention rekan tim. | P2 |

**Siklus status booking**

```
Pending ──► Confirmed ──► In Progress ──► Completed
   │             │
   └──► Rejected └──► Cancelled
```

| Status | Warna (lihat Design System) |
| --- | --- |
| Pending | Kuning (warning) |
| Confirmed | Biru (info) |
| In Progress | Oranye/kuning |
| Completed | Hijau (success) |
| Cancelled / Rejected | Merah (danger) |

> Status selalu ditampilkan dengan **titik warna + teks**, tidak hanya warna.

### 9.5 Calendar

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| CAL-01 | Tampilan Bulan / Minggu / Hari / Agenda; booking diberi warna per kategori layanan. | P0 |
| CAL-02 | Blokir tanggal/rentang waktu (libur, perjalanan, acara pribadi) dan atur jam kerja. | P0 |
| CAL-03 | Atur kapasitas sesi per hari dan buffer antar sesi. | P1 |
| CAL-04 | Sinkronisasi satu arah/dua arah dengan Google Calendar. | P1 |
| CAL-05 | Seret-dan-lepas untuk jadwal ulang (disertai konfirmasi). | P2 |

### 9.6 Clients

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| CLI-01 | Daftar klien (nama, kontak, jumlah booking, total nilai, kontak terakhir). | P0 |
| CLI-02 | Profil klien: riwayat booking, pembayaran, pesan, catatan, tag. | P0 |
| CLI-03 | Impor/ekspor CSV. | P1 |
| CLI-04 | Penghapusan/anonimisasi data klien atas permintaan (kepatuhan privasi). | P1 |

### 9.7 Inbox (Pesan Masuk)

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| INB-01 | Semua pesan dari form kontak masuk ke satu inbox dengan status Baru/Dibalas/Arsip. | P0 |
| INB-02 | Balas lewat email dari dashboard (template balasan tersimpan). | P1 |
| INB-03 | Ubah pesan menjadi booking/klien dengan satu klik. | P1 |
| INB-04 | Penanda inquiry belum dibalas > 24 jam muncul di To-do Overview. | P1 |

### 9.8 Manage – Konten

**Portfolio & Galeri**

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| MNG-01 | CRUD kategori dan proyek/galeri (judul, slug, deskripsi, sampul, urutan, status draft/terbit). | P0 |
| MNG-02 | Unggah banyak foto sekaligus (drag-and-drop) dengan progres, batas ukuran (mis. 25 MB/foto), validasi tipe. | P0 |
| MNG-03 | Pemrosesan otomatis: kompres, buat banyak ukuran, WebP/AVIF, hapus metadata lokasi (EXIF GPS) secara default. | P0 |
| MNG-04 | Urutkan foto dengan drag-and-drop, tentukan foto sampul, isi alt text dan caption. | P0 |
| MNG-05 | Hitung jumlah foto per kategori otomatis (untuk kartu "45 Photos"). | P0 |

**Layanan & Paket**

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| MNG-10 | CRUD layanan, paket, add-on, FAQ; harga, durasi, inklusi, ketersediaan. | P0 |
| MNG-11 | Atur nominal & persentase DP per paket. | P0 |

**Testimoni**

| ID | Kebutuhan | Prioritas |
|---|---|---|
| MNG-20 | CRUD testimoni (nama, peran/jenis klien, teks, rating, avatar, tampil di Home). | P0 |

**Blog & Halaman**

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| MNG-30 | Editor artikel (rich text/Markdown), gambar, kategori, tag, jadwal terbit, SEO meta. | P1 |
| MNG-31 | Edit konten Home & About (blok teks/gambar terstruktur, bukan HTML bebas). | P1 |

### 9.9 Pembayaran & Invoice

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| PAY-01 | Catat pembayaran manual (jumlah, metode, tanggal, bukti), hitung sisa tagihan otomatis. | P0 |
| PAY-02 | Buat invoice PDF bermerek (nomor unik `INV-000123`) dan kirim via email. | P0 |
| PAY-03 | Status pembayaran: Belum bayar, DP dibayar, Lunas, Refund. | P0 |
| PAY-04 | Integrasi payment gateway (pembayaran online + webhook). | P1 |
| PAY-05 | Pencatatan pengeluaran (kategori: peralatan, transport, editing, dll.) untuk grafik Pendapatan vs Pengeluaran. | P1 |
| PAY-06 | Pengingat otomatis jatuh tempo pelunasan. | P2 |

### 9.10 Reports

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| RPT-01 | Laporan pendapatan per periode, per layanan, per paket. | P1 |
| RPT-02 | Laporan booking: jumlah, tingkat konfirmasi, pembatalan, sumber inquiry. | P1 |
| RPT-03 | Ekspor CSV/PDF. | P1 |
| RPT-04 | Top kategori & paket terlaris. | P2 |

### 9.11 Settings

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| SET-01 | Profil bisnis (nama, logo, kontak, alamat, sosial). | P0 |
| SET-02 | Template email (konfirmasi, penolakan, pengingat, invoice) dengan variabel dinamis. | P0 |
| SET-03 | Preferensi booking (lead time minimum, jam kerja, zona waktu, kebijakan pembatalan). | P0 |
| SET-04 | Pengaturan SEO & analytics, integrasi (Google Calendar, payment gateway, WhatsApp). | P1 |
| SET-05 | Pengaturan mata uang & format tanggal/angka. | P1 |

### 9.12 Notifikasi

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| NTF-01 | Notifikasi dalam aplikasi (ikon lonceng + indikator titik) untuk booking baru, pesan baru, pembayaran masuk. | P0 |
| NTF-02 | Email ke admin untuk booking baru dan pesan baru. | P0 |
| NTF-03 | Preferensi notifikasi per pengguna. | P2 |

---

## 10. Model Data (Tingkat Tinggi)

| Entitas | Atribut utama |
| --- | --- |
| **User** | id, nama, email, password_hash, peran, status, 2FA, last_login |
| **Client** | id, nama, email, telepon, catatan, tag, sumber, created_at |
| **Service** | id, nama, slug, deskripsi, kategori, gambar, urutan, aktif |
| **Package** | id, service_id, nama, harga, durasi, jumlah_foto, inklusi[], dp_persen, aktif |
| **AddOn** | id, nama, harga, deskripsi |
| **Booking** | id, kode, client_id, service_id, package_id, tanggal_mulai, tanggal_selesai, lokasi, detail_acara, status, total, catatan_internal, sumber |
| **BookingAddOn** | booking_id, addon_id, qty, harga |
| **Payment** | id, booking_id, jenis (DP/pelunasan/refund), jumlah, metode, status, referensi, dibayar_pada |
| **Invoice** | id, nomor, booking_id, total, status, jatuh_tempo, pdf_url |
| **Expense** | id, tanggal, kategori, jumlah, catatan |
| **BlockedDate** | id, mulai, selesai, alasan |
| **Category** | id, nama, slug, sampul, urutan |
| **Gallery** | id, category_id, judul, slug, deskripsi, status, tanggal_terbit |
| **Photo** | id, gallery_id, url_asli, varian[], alt, caption, urutan, lebar, tinggi |
| **Testimonial** | id, nama, peran, teks, rating, avatar, tampilkan_di_home |
| **Post** | id, judul, slug, konten, kategori, tag[], status, tanggal_terbit, seo |
| **Message** | id, nama, email, subjek, isi, status, client_id? |
| **Notification** | id, user_id, tipe, payload, dibaca |
| **AuditLog** | id, user_id, aksi, entitas, entitas_id, sebelum/sesudah, waktu |
| **Setting** | key, value (JSON) |

**Aturan penting:**

- `Booking` tidak boleh tumpang tindih dengan booking aktif lain atau `BlockedDate` (constraint di level database/transaksi).
- Penghapusan klien menggunakan *soft delete*/anonimisasi bila ada data keuangan terkait.

---

## 11. Kebutuhan Non-Fungsional

### 11.1 Performa

- LCP ≤ 2,5 dtk, CLS ≤ 0,1, INP ≤ 200 ms (mobile, 4G).
- Hero memakai gambar ter-optimasi dengan `preload`; sisanya lazy-load.
- Dashboard: tabel 10.000+ baris tetap responsif (paginasi/virtualisasi sisi server); waktu muat awal ≤ 2 dtk.
- Gunakan CDN untuk aset gambar dan caching agresif untuk halaman publik.

### 11.2 SEO

- Render sisi server/statis untuk halaman publik, heading terstruktur, sitemap, `robots.txt`, canonical, structured data.
- Slug bersih, alt text wajib untuk foto yang diterbitkan.

### 11.3 Keamanan

- HTTPS di semua halaman, HSTS, header keamanan (CSP, X-Frame-Options, dll.).
- Kata sandi di-hash (argon2/bcrypt), proteksi brute-force (rate limit + lockout), CSRF/XSS/SQL injection mitigasi.
- Otorisasi berbasis peran diterapkan di **server**, bukan hanya UI.
- Upload file: validasi tipe/ukuran di server, pindai/sanitasi, simpan di object storage privat dengan URL publik hanya untuk varian terbit.
- Backup database harian, retensi minimal 14 hari, uji restore berkala.
- Audit log untuk aksi sensitif (ubah peran, hapus data, ubah harga).

### 11.4 Privasi & Kepatuhan

- Kebijakan privasi dan syarat layanan; persetujuan cookie.
- Data pribadi klien dikumpulkan seperlunya; mekanisme hapus/ekspor data atas permintaan.
- Hapus metadata lokasi (EXIF GPS) pada foto publik.
- Sesuaikan dengan regulasi pelindungan data pribadi yang berlaku di wilayah operasi.

### 11.5 Aksesibilitas

- Target **WCAG 2.1 AA**: kontras, navigasi keyboard, fokus terlihat, label ARIA, alt text, dukungan `prefers-reduced-motion`.
- Detail visual mengikuti `DESIGN-SYSTEM.md`.

### 11.6 Kompatibilitas

- Browser: 2 versi terbaru Chrome, Safari, Firefox, Edge; iOS Safari 15+, Android Chrome.
- Dashboard dioptimalkan untuk desktop/tablet dan tetap dapat dipakai di ponsel untuk tugas inti (cek jadwal, balas pesan, konfirmasi booking).

### 11.7 Ketersediaan & Observabilitas

- Uptime target 99,5%.
- Pemantauan error (mis. Sentry), log terpusat, health check, alert untuk kegagalan email/webhook pembayaran.

### 11.8 Skalabilitas

- Dirancang untuk ±50.000 kunjungan/bulan, ±500 booking/bulan, ±50.000 foto pada tahap awal, dengan jalur peningkatan tanpa desain ulang.

---

## 12. Integrasi

| Integrasi | Tujuan | Prioritas |
| --- | --- | --- |
| Layanan email transaksional (mis. Resend, SES, Postmark) | Konfirmasi, notifikasi, invoice | P0 |
| Object storage + CDN + image processing | Foto & aset | P0 |
| Analytics (mis. GA4/Plausible) | Pengukuran trafik & konversi | P0 |
| CAPTCHA (Turnstile/reCAPTCHA) | Anti-spam form | P0 |
| Google Calendar | Sinkronisasi jadwal | P1 |
| Payment gateway (mis. Midtrans, Xendit, Stripe — sesuai wilayah) | DP/pelunasan online | P1 |
| WhatsApp (tautan `wa.me`, opsional Business API) | Komunikasi cepat | P1 |
| Embed video (YouTube/Vimeo) | Showreel | P1 |
| Google Maps | Lokasi & kontak | P2 |

---

## 13. Rekomendasi Teknis (Tidak Mengikat)

| Lapisan | Opsi yang disarankan |
| --- | --- |
| Frontend | Next.js (React) + TypeScript, Tailwind CSS (token dari `DESIGN-SYSTEM.md`) |
| Backend/API | Next.js Route Handlers atau NestJS; validasi dengan Zod |
| Database | PostgreSQL (dengan exclusion constraint untuk mencegah double-booking) |
| ORM | Prisma atau Drizzle |
| Auth | Auth.js / Lucia / solusi terkelola; sesi berbasis cookie `HttpOnly` |
| Penyimpanan | S3-kompatibel (Cloudflare R2/S3) + CDN, pemrosesan gambar via sharp/Cloudflare Images |
| Hosting | Vercel/Cloudflare + database terkelola |
| Grafik | Recharts / ECharts (gaya sesuai Design System) |
| Pengujian | Vitest/Jest (unit), Playwright (E2E), axe (aksesibilitas) |
| CI/CD | GitHub Actions, preview deployment per PR |

---

## 12a. Analytics & Pelacakan Event

| Event | Properti |
| --- | --- |
| `view_portfolio_category` | kategori |
| `open_lightbox` | kategori, id foto |
| `click_book_cta` | lokasi CTA (navbar, hero, CTA band, galeri) |
| `booking_step_viewed` | langkah 1–4 |
| `booking_submitted` | layanan, paket, nilai |
| `booking_payment_started` / `_completed` | metode, nilai |
| `contact_submitted` | – |
| `play_showreel` | – |

Funnel utama: **Kunjungan → Lihat portofolio → Klik CTA → Mulai booking → Submit → Terkonfirmasi**.

---

## 14. Rencana Rilis (Estimasi)

> Estimasi kasar untuk tim kecil (1–2 developer + 1 desainer); perlu divalidasi setelah desain & arsitektur final.

| Milestone | Cakupan | Estimasi |
| --- | --- | --- |
| **M0 – Fondasi** | Setup repo, CI/CD, token Design System, skema database, autentikasi & peran | Minggu 1–2 |
| **M1 – Situs Publik (statis)** | Home, About, Services, Portfolio, Contact, SEO dasar | Minggu 3–5 |
| **M2 – CMS Konten** | Manajemen kategori/galeri/foto, layanan & paket, testimoni | Minggu 4–6 |
| **M3 – Booking Inti** | Form booking, kalender ketersediaan, Bookings & Calendar di dashboard, email | Minggu 6–9 |
| **M4 – Operasional** | Klien, Inbox, invoice & pembayaran manual, Overview & Reports dasar | Minggu 9–11 |
| **M5 – Hardening** | Blog, performa, aksesibilitas, keamanan, UAT, perbaikan bug | Minggu 11–12 |
| **Rilis MVP** | Go-live, monitoring | Minggu 12–13 |

---

## 15. Risiko & Mitigasi

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Foto beresolusi tinggi membuat situs lambat | Konversi turun, SEO buruk | Pipeline gambar otomatis, CDN, lazy-load, batas ukuran |
| Double-booking | Reputasi buruk | Constraint database + transaksi + uji konkurensi |
| Spam pada form | Inbox penuh, biaya email | CAPTCHA, honeypot, rate limit |
| Lingkup membengkak (portal klien, e-commerce) | Jadwal molor | Disiplin fase rilis; fitur P2 ditunda |
| Ketergantungan pada payment gateway | Alur DP terhambat | Mulai dengan pencatatan manual; gateway di v1.5 |
| Kebocoran data klien | Kerugian hukum/reputasi | RBAC server-side, audit log, enkripsi, backup |
| Hak cipta/izin tampil foto klien | Sengketa | Kolom persetujuan publikasi per proyek, kebijakan di kontrak |
| Referensi desain dashboard bertema fintech | Salah konteks UI | Adaptasi komponen sesuai bagian 9.3; validasi dengan Owner |

---

## 16. Pertanyaan Terbuka

1. Apakah situs untuk **satu fotografer** atau akan berkembang menjadi **studio dengan beberapa fotografer**?
2. Apakah **pembayaran online** wajib di MVP, atau cukup pencatatan manual?
3. Mata uang, bahasa, dan zona waktu utama? Perlu **dua bahasa** sejak awal?
4. Apakah klien membutuhkan **galeri privat/unduh foto** lebih cepat dari Fase 2?
5. Apakah ada **domain, logo, dan brand guideline** resmi (nama "Lenscraft" hanya placeholder dari referensi)?
6. Seberapa besar **kapasitas sesi per hari** dan apakah ada beberapa jenis sumber daya (fotografer, studio, peralatan) yang perlu dijadwalkan?
7. Siapa saja pengguna dashboard dan hak aksesnya?
8. Apakah perlu **kontrak/tanda tangan digital** pada tahap awal?
9. Sumber aset: apakah foto portofolio, testimoni, dan teks sudah tersedia?
10. Batas anggaran bulanan untuk hosting, penyimpanan, email, dan payment gateway?

---

## 17. Glosarium

| Istilah | Arti |
| --- | --- |
| **Booking** | Permintaan/pemesanan sesi foto oleh klien. |
| **DP** | Uang muka sebagai penguat pemesanan. |
| **Showreel** | Video ringkas kumpulan karya terbaik. |
| **Proofing** | Proses klien memilih/menandai foto favorit dari galeri privat. |
| **CTA** | *Call to action*, ajakan bertindak (mis. "Book a Session"). |
| **RBAC** | *Role-Based Access Control*, hak akses berdasarkan peran. |
| **LCP / CLS / INP** | Metrik performa web (*Core Web Vitals*). |

---

## 18. Riwayat Revisi

| Versi | Tanggal | Perubahan | Penulis |
|---|---|---|---|
| 0.1 | 2026-11-27 | Draf awal berdasarkan referensi desain | – |
