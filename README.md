# Lenscraft Photography

Website studio fotografi + dashboard admin internal. Situs publik berbahasa Indonesia untuk portofolio dan pemesanan sesi; dashboard dipakai tim studio untuk booking, klien, jadwal, pembayaran, konten, dan rekrutmen.

Dokumen acuan: [`docs/PRD.md`](docs/PRD.md), [`docs/Design/DESIGN-SYSTEM.md`](docs/Design/DESIGN-SYSTEM.md), [`docs/Design/DESIGN-PUBLIC.md`](docs/Design/DESIGN-PUBLIC.md), [`docs/Design/DESIGN-DASHBOARD.md`](docs/Design/DESIGN-DASHBOARD.md), [`docs/Design/LOGO-GUIDE.md`](docs/Design/LOGO-GUIDE.md).

## Fitur

- **Situs publik** — beranda, portofolio per kategori, layanan/paket, profil studio, blog, FAQ, karier, kontak, testimoni, dan alur booking bertahap.
- **Booking mandiri** — pilih paket, ruang, tanggal, dan jam; ketersediaan dihitung dari booking aktif, `blocked_dates`, dan kalender studio. Slot dikunci lewat advisory lock PostgreSQL agar tidak terjadi double-booking.
- **Jadwal ulang** — klien memindahkan jadwal sekali lewat `/booking/reschedule` menggunakan kode booking + email, paling lambat 48 jam sebelum sesi.
- **Dashboard** — ringkasan, daftar/detail booking, kalender + blokir tanggal, klien, inbox pesan, pembayaran & invoice, laporan, pengaturan pengguna, dan area Manage (portofolio, blog, layanan, karier, testimoni, FAQ, studio).
- **Login** — halaman masuk dua kolom: panel arsip galeri terbit sebagai konteks visual dan form dengan label, status pending, pesan error, serta captcha setelah 3 percobaan gagal.
- **Konten publik** — galeri, blog, karier, testimoni, dan brand dibaca dari database dengan cache `minutes` dan tag `public-content`; paket, add-on, FAQ, dan legal dibaca dari konfigurasi `src/data`.
- **Keamanan dasar** — sesi JWT httpOnly, verifikasi ulang user ke database, rate limit per klien, honeypot, validasi Zod, dan Cloudflare Turnstile pada form booking/kontak/ulasan (aktif saat secret diisi).

## Stack

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, `cacheComponents` + `partialPrefetching`) |
| UI | React 19.3, Tailwind CSS 4 via `@tailwindcss/turbopack` |
| Database | PostgreSQL + Prisma 7 (`prisma-client`, driver adapter `@prisma/adapter-pg`) |
| Auth | scrypt (`node:crypto`) + JWT HS256 (`jose`) di cookie `lc_session` |
| Storage | Cloudflare R2 (S3 SDK, presigned PUT) |
| Cache/rate limit | Upstash Redis (REST), fallback in-memory untuk satu instance |
| Anti-bot | Cloudflare Turnstile (booking/kontak/ulasan) + captcha aritmetika bertanda tangan (login) |
| Notifikasi | WhatsApp gateway opsional (`POST { target, message }`) |
| Validasi | Zod 4 |

Prasyarat: Node.js ≥ 20.9.0, PostgreSQL.

## Setup

```bash
npm install
cp .env.example .env      # isi DATABASE_URL dan JWT_SECRET
npx prisma migrate deploy # atau `npx prisma migrate dev` saat mengembangkan skema
npm run db:seed           # hanya membuat akun Owner/Staff dari env
npm run dev
```

`npm install` menjalankan `prisma generate` lewat `postinstall` dan menulis klien ke `src/generated/prisma` (gitignored). Jika generate gagal, jalankan `npx prisma generate` manual. Konfigurasi CLI Prisma ada di `prisma7.config.ts` (nama berkas yang dicari Prisma 7 lebih dulu), dan seed **tidak** berjalan otomatis setelah migrasi.

Buka <http://localhost:3000>, dashboard di `/dashboard` (butuh login di `/login`).

### Lingkungan lokal

Arahkan `DATABASE_URL` di `.env` ke PostgreSQL lokal, bukan database produksi. Prisma CLI, migrasi, dan seed hanya membaca `.env`; `.env.local` hanya meng-override runtime Next.js. `npm run test:db` juga membaca `.env`, jadi pastikan nilainya non-produksi sebelum dijalankan.

Deploy Vercel memakai `vercel-build`: migrasi hanya dijalankan saat `VERCEL_ENV=production`, sehingga build preview tidak menyentuh skema live.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan (Turbopack) |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm test` | Test unit `booking`, `jwt`, `turnstile` (tanpa database) |
| `npm run test:db` | Test transaksi booking; memakai `DATABASE_URL` dari `.env` (lokal/staging, bukan produksi) |
| `npm run db:seed` | Seed akun Owner/Staff (idempoten, hanya dari env) |
| `npm run vercel-build` | Migrasi production + build (dipakai Vercel) |

## Environment

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `DATABASE_URL` | ya | Koneksi PostgreSQL (dipakai Prisma CLI dan runtime) |
| `JWT_SECRET` | ya | ≥ 32 karakter; menandatangani sesi dan captcha login |
| `NEXT_PUBLIC_SITE_URL` | produksi | Origin absolut untuk metadata/canonical |
| `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` | seed | Akun Owner |
| `SEED_OWNER_NAME` / `SEED_STAFF_NAME` | – | Nama tampilan akun seed (default `Owner`/`Staff`) |
| `SEED_STAFF_EMAIL` / `SEED_STAFF_PASSWORD` | – | Akun Staff opsional |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | upload | Cloudflare R2; upload CV dan gambar konten |
| `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` | – | Upstash Redis; tanpa ini rate limit hanya per proses |
| `UPSTASH_KEY_PREFIX` | – | Prefix key rate limit, pemisah antar-environment |
| `NEXT_PUBLIC_TURNSTILE_SITEKEY` | – | Site key Turnstile; kosong = widget disembunyikan |
| `TURNSTILE_SECRET_KEY` | produksi | Secret siteverify; di produksi tanpa secret, semua submission publik ditolak |
| `WHATSAPP_API_URL` / `WHATSAPP_API_TOKEN` | – | Gateway notifikasi studio (opsional) |
| `NOTIFY_WHATSAPP_TO` | – | Nomor tujuan notifikasi; fallback ke nomor di `src/lib/site-config.ts` |

## Rute

### Publik

`/` · `/portofolio` · `/portofolio/[kategori]` · `/layanan` · `/studio` · `/tentang-kami` · `/testimoni` · `/blog` · `/blog/[slug]` · `/faq` · `/karier` · `/karier/[slug]` · `/kontak` · `/booking` · `/booking/reschedule` · `/syarat-ketentuan` · `/kebijakan-privasi`.

Filter tab portofolio memakai query `?kategori=wedding|graduation|family|product|studio`; `/portofolio/[kategori]` tetap tersedia untuk tautan langsung dan metadata.

### Internal

`/login` · `/dashboard` (dijaga `src/proxy.ts`, diverifikasi ulang ke DB di `src/lib/auth/session.ts`).

| Halaman | Isi |
| --- | --- |
| `/dashboard` | Ringkasan operasional |
| `/dashboard/bookings` | Daftar booking, filter, aksi status |
| `/dashboard/bookings/baru` | Input booking manual |
| `/dashboard/bookings/[kode]` | Detail booking, pembayaran, invoice, log |
| `/dashboard/calendar` | Kalender studio + blokir tanggal |
| `/dashboard/clients` / `[id]` | Daftar dan detail klien |
| `/dashboard/inbox` | Pesan kontak masuk |
| `/dashboard/payments` | Pembayaran dan invoice |
| `/dashboard/reports` | Laporan (Owner) |
| `/dashboard/settings` | Pengguna dan pengaturan (Owner) |
| `/dashboard/manage/*` | Portofolio, blog, layanan, karier, testimoni, FAQ, studio |

Hak akses per peran: `OWNER` semua modul; `STAFF` semua kecuali laporan dan pengaturan; `EDITOR` ringkasan dan Manage.

### API (`src/app/api`)

| Endpoint | Isi |
| --- | --- |
| `GET /api/availability` | Slot per tanggal/paket/ruang; bentrok dihitung dari booking aktif dan `blocked_dates` |
| `POST /api/booking` | Rate limit, validasi Zod, Turnstile/honeypot, cek ulang slot, upsert klien, simpan booking `PENDING` |
| `GET /api/booking/reschedule` | Detail booking untuk form jadwal ulang (kode + email) |
| `POST /api/booking/reschedule` | Pindahkan jadwal sekali, ≥ 48 jam sebelum sesi, dengan lock slot |
| `POST /api/contact` | Pesan masuk ke `messages` dengan status `NEW` |
| `POST /api/testimonials` | Ulasan masuk sebagai `PENDING`, tampil setelah disetujui admin |
| `POST /api/careers/apply` | Lamaran masuk ke `applicants`; CV opsional diunggah ke R2 |
| `POST /api/auth/logout` | Hapus cookie sesi, redirect ke `/login` |

## Struktur proyek

```text
fotostudio/
├─ prisma/
│  ├─ schema.prisma              # skema Prisma: user, booking, konten, rekrutmen
│  ├─ migrations/                # riwayat migrasi PostgreSQL
│  └─ seed.ts                    # akun Owner/Staff dari env (idempoten)
├─ scripts/
│  └─ migrate-deploy.mjs         # migrate deploy hanya di Vercel production
├─ public/
│  └─ brand/lenscraft/           # logo, varian, favicon, OG image, manifest
├─ docs/
│  ├─ PRD.md
│  └─ Design/                    # design system, panduan publik/dashboard, logo
├─ src/
│  ├─ proxy.ts                   # guard optimistis /dashboard dan /login
│  ├─ app/
│  │  ├─ layout.tsx              # root layout, metadata, font
│  │  ├─ globals.css             # token warna, tipografi, utilitas
│  │  ├─ page.tsx                # beranda
│  │  ├─ (auth)/login/           # login + panel arsip galeri
│  │  ├─ (dashboard)/
│  │  │  ├─ layout.tsx           # shell dashboard + sesi
│  │  │  ├─ error.tsx            # error boundary dashboard
│  │  │  ├─ not-found.tsx
│  │  │  └─ dashboard/
│  │  │     ├─ page.tsx          # overview
│  │  │     ├─ bookings/         # daftar, baru, [kode] + form aksi
│  │  │     ├─ calendar/         # kalender + blokir tanggal
│  │  │     ├─ clients/          # daftar + [id]
│  │  │     ├─ inbox/
│  │  │     ├─ manage/           # portofolio, blog, layanan, karier,
│  │  │     │                    # testimoni, faq, studio
│  │  │     ├─ payments/
│  │  │     ├─ reports/
│  │  │     └─ settings/
│  │  ├─ api/
│  │  │  ├─ auth/logout/
│  │  │  ├─ availability/
│  │  │  ├─ booking/             # create + reschedule
│  │  │  ├─ careers/apply/       # lamaran + upload CV ke R2
│  │  │  ├─ contact/
│  │  │  └─ testimonials/
│  │  ├─ blog/ · karier/ · portofolio/   # halaman publik + [slug]/[kategori]
│  │  ├─ booking/                # wizard booking + reschedule
│  │  ├─ layanan/ · studio/ · tentang-kami/ · testimoni/ · faq/ · kontak/
│  │  ├─ syarat-ketentuan/ · kebijakan-privasi/
│  │  ├─ manifest.ts
│  │  └─ favicon.ico · icon*.png · apple-icon.png
│  ├─ components/
│  │  ├─ brand-mark.tsx          # logo SVG reusable
│  │  ├─ dashboard/
│  │  │  ├─ shell.tsx            # sidebar, header, navigasi per peran
│  │  │  ├─ ui.tsx               # tabel, kartu, badge, tombol, state
│  │  │  ├─ charts.tsx           # grafik laporan
│  │  │  ├─ icons.tsx            # ikon dashboard
│  │  │  └─ overlay.tsx          # dialog/drawer
│  │  └─ public/                 # komponen situs publik
│  │     ├─ site-header.tsx · site-footer.tsx
│  │     ├─ booking-wizard.tsx · calendar-slot-picker.tsx
│  │     ├─ package-card.tsx · photo-gallery.tsx · review-grid.tsx
│  │     ├─ category-tabs.tsx · page-hero.tsx · empty-state.tsx · cta-band.tsx
│  │     ├─ contact-form.tsx · apply-form.tsx · review-form.tsx
│  │     └─ turnstile.tsx · faq-search.tsx · post-list.tsx
│  ├─ data/
│  │  ├─ packages.json           # paket & harga
│  │  ├─ addons.json             # add-on
│  │  ├─ faq.json                # FAQ
│  │  └─ legal.ts                # syarat ketentuan + kebijakan privasi
│  ├─ generated/prisma/          # hasil `prisma generate` (gitignored)
│  └─ lib/
│     ├─ auth/
│     │  ├─ crypto.ts            # hash scrypt + verifikasi
│     │  ├─ jwt.ts               # tanda tangan/verifikasi token sesi
│     │  ├─ session.ts           # cookie, requireUser, requireRole
│     │  ├─ actions.ts           # server action login (lockout + captcha)
│     │  └─ captcha.ts           # soal aritmetika bertanda tangan
│     ├─ dashboard/
│     │  ├─ queries.ts           # baca data dashboard + requireScope
│     │  ├─ actions.ts           # server action tulis + BOOKING_FLOW
│     │  └─ format.ts            # format tanggal/uang + label status
│     ├─ public/
│     │  └─ queries.ts           # baca konten publik, cache `minutes`
│     ├─ booking.ts              # konfigurasi, validasi, hitung slot
│     ├─ booking-store.ts        # transaksi, advisory lock, cek bentrok
│     ├─ prisma.ts               # singleton Prisma + adapter-pg
│     ├─ r2.ts                   # presigned upload + URL publik
│     ├─ rate-limit.ts           # fixed window Upstash/in-memory
│     ├─ turnstile.ts            # siteverify Cloudflare
│     ├─ notify.ts               # notifikasi WhatsApp best-effort
│     ├─ validation.ts           # skema WhatsApp + helper validasi
│     ├─ site-config.ts          # kontak, jam buka, sosial, URL situs
│     ├─ packages.ts             # loader + validasi paket/add-on
│     ├─ faq.ts · legal.ts       # loader konten statis
│     ├─ categories.ts           # kategori portofolio
│     ├─ photos.ts · posts.ts · jobs.ts · testimonials.ts  # tipe publik
│     ├─ about.ts · home.ts      # copy halaman statis
│     └─ booking.test.ts · booking-store.test.ts
│        · auth/jwt.test.ts · turnstile.test.ts
├─ next.config.ts                # image optimizer, cacheComponents, Turbopack
├─ prisma7.config.ts             # Prisma CLI + seed
├─ eslint.config.mjs
├─ tsconfig.json
├─ r2-cors.json                  # CORS bucket R2 untuk upload langsung
└─ .env.example
```

Catatan struktur:

- `src/app` memakai route group: `(auth)` untuk login, `(dashboard)` untuk seluruh area internal. URL tidak menyertakan nama group.
- `src/components/public` berisi komponen presentasional + form klien; logika data tetap di `src/lib`.
- `src/lib/dashboard/queries.ts` adalah satu-satunya jalur baca dashboard dan menegakkan `ROLE_SCOPE`; `src/lib/dashboard/actions.ts` menegakkan `BOOKING_FLOW` untuk transisi status.
- `src/generated/prisma` tidak di-commit. Jalankan `npx prisma generate` setelah mengubah `schema.prisma`.

## Arsitektur singkat

- **Konten publik** memakai dua sumber: paket/add-on/FAQ/legal dari `src/data/*.json` dan modul `src/lib` yang memvalidasi saat dimuat (data buruk gagal di build); galeri, blog, karier, testimoni, dan brand dibaca dari database lewat `src/lib/public/queries.ts` dengan cache `minutes` dan tag `public-content`.
- **Dashboard** selalu membaca baris terbaru dari database (tanpa cache) agar perubahan langsung terlihat setelah refresh. Setiap server action membaca ulang sesi karena action adalah endpoint publik.
- **Booking** menghitung ketersediaan dari jam operasional, durasi paket, `blocked_dates`, dan booking aktif; penulisan memakai transaksi + advisory lock per `tanggal:ruang` dan partial unique index sebagai lapisan kedua.
- **Upload** memakai presigned PUT ke R2; browser mengunggah langsung, server hanya menyimpan URL.
- **Rate limit** memakai Upstash bila tersedia; tanpa Upstash, limiter in-memory hanya melindungi satu instance.

## Diagram

### ERD

Model Prisma saat ini mencakup akun internal, siklus booking, konten publik, dan rekrutmen. Tabel yang belum punya UI tetap ditampilkan agar skema terbaca utuh.

```mermaid
erDiagram
    User ||--o{ Post : menulis
    User ||--o{ ActivityLog : aktor
    Client ||--o{ Booking : memesan
    Booking ||--o{ Payment : menerima
    Booking ||--o| Invoice : ditagih
    Booking ||--o{ ActivityLog : riwayat
    Gallery ||--o{ Photo : berisi
    Job ||--o{ Applicant : menerima

    User {
        string id PK
        string name
        string email UK
        string passwordHash
        UserRole role
        boolean isActive
        int failedLogins
        datetime lockedUntil
        datetime lastLoginAt
    }

    Client {
        string id PK
        string nama
        string email UK
        string whatsapp
        string alamat
        json tags
        string catatan
    }

    Booking {
        string id PK
        string kode UK
        string clientId FK
        string nama
        string email
        string whatsapp
        string paketId
        string paketNama
        string kategori
        date tanggal
        string waktu
        string ruang
        int jumlahOrang
        json addons
        int total
        int dp
        BookingStatus status
        PaymentStatus paymentStatus
        string kodePromo
    }

    Payment {
        string id PK
        string bookingId FK
        int jumlah
        PaymentMethod metode
        datetime tanggal
        string buktiUrl
    }

    Invoice {
        string id PK
        string nomor UK
        string bookingId FK
        int total
        int terbayar
        datetime jatuhTempo
        InvoiceStatus status
    }

    ActivityLog {
        string id PK
        string actorId FK
        string actorNama
        string aksi
        string entitas
        string entitasId
        json meta
        string bookingId FK
        datetime createdAt
    }

    Gallery {
        string id PK
        string judul
        string slug UK
        string kategori
        string deskripsi
        string sampul
        ContentStatus status
        datetime publishedAt
    }

    Photo {
        string id PK
        string galleryId FK
        string src
        string alt
        string caption
        int width
        int height
        int urutan
    }

    Message {
        string id PK
        string nama
        string email
        string subjek
        string pesan
        MessageStatus status
        datetime repliedAt
    }

    Testimonial {
        string id PK
        string nama
        string sesi
        string kutipan
        int rating
        ReviewStatus status
        boolean tampilDiHome
    }

    Brand {
        string id PK
        string nama
        string sektor
        string logoUrl
        string studiKasus
        string hasil
        int urutan
    }

    Post {
        string id PK
        string slug UK
        string judul
        string kategori
        string ringkas
        json isi
        string sampul
        string sampulAlt
        ContentStatus status
        datetime publishedAt
        string penulisId FK
    }

    Job {
        string id PK
        string slug UK
        string posisi
        string tipe
        string lokasi
        datetime ditutup
        string ringkas
        string deskripsi
        JobStatus status
    }

    Applicant {
        string id PK
        string jobId FK
        string nama
        string email
        string whatsapp
        string portofolio
        string pesan
        string cvUrl
        ApplicantStatus status
    }

    BlockedDate {
        string id PK
        date tanggal UK
        string alasan
    }

    SiteSetting {
        string key PK
        json value
    }

    MediaAsset {
        string id PK
        MediaKind kind
        string url
        string alt
        string caption
        int width
        int height
    }
```

### Flowchart booking

Alur dari pengunjung memesan slot sampai admin menutup siklus booking. Status hanya boleh berpindah sesuai `BOOKING_FLOW` di `src/lib/dashboard/actions.ts`: `PENDING → CONFIRMED/REJECTED/CANCELLED`, `CONFIRMED → IN_PROGRESS/CANCELLED`, `IN_PROGRESS → COMPLETED/CANCELLED`, `COMPLETED → REFUNDED`.

```mermaid
flowchart TD
    A([Pengunjung membuka /booking]) --> B[Pilih paket, ruang, tanggal]
    B --> C[GET /api/availability]
    C --> D{Slot tersedia?}
    D -- Tidak --> E[Tampilkan slot terdekat]
    E --> B
    D -- Ya --> F[Isi data diri dan setujui S&K]
    F --> G[POST /api/booking]
    G --> H{Lolos rate limit, validasi, Turnstile, honeypot?}
    H -- Tidak --> I[Tampilkan pesan error]
    I --> F
    H -- Ya --> J[Cek ulang slot ke database]
    J -- Bentrok --> E
    J -- Tersedia --> K[Upsert Client<br/>Simpan Booking PENDING]
    K --> L[Booking menahan slot 24 jam]
    L --> M[Halaman sukses dengan kode BKG-xxxxxx]
    M --> N([Admin login ke dashboard])
    N --> O[Buka /dashboard/bookings]
    O --> P{Keputusan admin}
    P -- Tolak --> Q[REJECTED atau CANCELLED]
    P -- Konfirmasi --> R[CONFIRMED]
    R --> S[Sesi berjalan: IN_PROGRESS]
    S --> T[COMPLETED]
    R --> U[Catat DP atau pelunasan]
    U --> V[Payment dan Invoice]
    V --> W{Total terbayar?}
    W -- Sebagian --> X[paymentStatus DP_PAID]
    W -- Lunas --> Y[paymentStatus PAID]
```

Catatan alur:

- `PENDING` lebih dari 24 jam tidak lagi dihitung sebagai slot terpakai (`PENDING_HOLD_MS` di `src/lib/booking-store.ts`); pengecekan ulang saat submit mencegah double-booking.
- Login dashboard: JWT di cookie `lc_session`, lalu `requireUser()` membaca ulang user dari database. Captcha muncul setelah 3 percobaan gagal, akun terkunci 15 menit setelah 5 percobaan gagal.
- Jadwal ulang: `GET/POST /api/booking/reschedule`, satu kali per booking, minimal 48 jam sebelum sesi (`RESCHEDULE_CONFIG` di `src/lib/booking.ts`).

## Batasan yang disengaja

- Email transaksional dan payment gateway belum tersambung. Pembayaran dicatat manual dari dashboard; invoice dibuat manual (nomor `INV-YYYYMM-####`) dan belum diekspor ke PDF.
- Slot `PENDING` menahan jadwal selama 24 jam, lalu dianggap lepas. Ketersediaan dihitung dari `bookings`, `blocked_dates`, dan daftar tanggal tutup di `BOOKING_CONFIG` (`src/lib/booking.ts`).
- Captcha login adalah soal aritmetika bertanda tangan (pembatas laju, bukan anti-bot penuh); form publik memakai Turnstile bila secret tersedia.
- Paket, add-on, FAQ, legal, dan profil studio masih dibaca dari `src/data`/`src/lib`; galeri, blog, karier, testimoni, dan brand dibaca dari database.
- `SiteSetting` dan `MediaAsset` sudah ada di skema tetapi belum dipakai UI.
- Beberapa halaman Manage (portofolio, blog, karier, layanan) masih baca-saja; aksi tulis yang aktif baru booking, pembayaran, invoice, blokir tanggal, status pesan, dan moderasi testimoni.

## Verifikasi

```bash
npm run lint
npm test
npm run build
```

Ketiganya harus bersih sebelum perubahan dianggap selesai. `npm run test:db` hanya dijalankan terhadap database lokal/staging.
