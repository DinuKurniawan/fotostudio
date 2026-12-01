# Lenscraft Photography

Website studio fotografi + dashboard admin internal. Situs publik berbahasa Indonesia untuk portofolio dan pemesanan sesi; dashboard dipakai tim studio untuk booking, klien, jadwal, dan konten.

Dokumen acuan: [`docs/PRD.md`](docs/PRD.md), [`docs/Design/DESIGN-SYSTEM.md`](docs/Design/DESIGN-SYSTEM.md), [`docs/Design/DESIGN-PUBLIC.md`](docs/Design/DESIGN-PUBLIC.md), [`docs/Design/DESIGN-DASHBOARD.md`](docs/Design/DESIGN-DASHBOARD.md).

## Stack

| Bagian | Pilihan |
| --- | --- |
| Framework | Next.js 16.4.6 (App Router, `cacheComponents` + `partialPrefetching`) |
| UI | React 19.3, Tailwind CSS 4 via `@tailwindcss/turbopack` |
| Database | PostgreSQL + Prisma 7 (`prisma-client`, driver adapter `@prisma/adapter-pg`) |
| Auth | scrypt (`node:crypto`) + JWT HS256 (`jose`) di cookie `lc_session` |
| Storage | Cloudflare R2 (S3 SDK, presigned PUT) |
| Cache/rate limit | Upstash Redis (REST) |
| Validasi | Zod 4 |

Prasyarat: Node.js ≥ 20.9.0, PostgreSQL.

## Setup

```bash
npm install
cp .env.example .env      # isi DATABASE_URL dan JWT_SECRET
npx prisma migrate deploy # atau `npx prisma migrate dev` saat mengembangkan skema
npx prisma generate       # klien Prisma ditulis ke src/generated/prisma (gitignored)
npm run db:seed           # hanya membuat akun Owner/Staff dari env
npm run dev
```

`prisma generate` wajib dijalankan sekali setelah install — tidak ada `postinstall`. Konfigurasi CLI Prisma ada di `prisma7.config.ts` (nama berkas yang dicari Prisma 7 lebih dulu), dan seed **tidak** berjalan otomatis setelah migrasi.

Buka <http://localhost:3000>, dashboard di `/dashboard` (butuh login di `/login`).

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Server pengembangan (Turbopack) |
| `npm run build` | Build produksi |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint (`eslint-config-next`) |
| `npm run db:seed` | Seed akun Owner/Staff (idempoten, hanya dari env) |

## Environment

| Variabel | Wajib | Fungsi |
| --- | --- | --- |
| `DATABASE_URL` | ya | Koneksi PostgreSQL (dipakai Prisma CLI dan runtime) |
| `JWT_SECRET` | ya | ≥ 32 karakter; menandatangani sesi dan captcha login |
| `NEXT_PUBLIC_SITE_URL` | produksi | Origin absolut untuk metadata/canonical |
| `SEED_OWNER_EMAIL` / `SEED_OWNER_PASSWORD` | seed | Akun Owner |
| `SEED_STAFF_EMAIL` / `SEED_STAFF_PASSWORD` | – | Akun Staff opsional |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | upload | Cloudflare R2 |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | – | Upstash Redis |

Dipakai di kode tetapi belum ada di `.env.example`: `NEXT_PUBLIC_REAL_REVIEWS` (menyalakan structured data ulasan; demo tetap keluar dari markup produksi selama kosong) dan `NEXT_PUBLIC_TURNSTILE_SITE_KEY`.

## Rute

Publik: `/` · `/portofolio` · `/portofolio/[kategori]` · `/layanan` · `/studio` · `/tentang-kami` · `/testimoni` · `/blog` · `/blog/[slug]` · `/faq` · `/karier` · `/karier/[slug]` · `/kontak` · `/booking` · `/syarat-ketentuan` · `/kebijakan-privasi`.

Internal: `/login` · `/dashboard` (dijaga `src/proxy.ts`, diverifikasi ulang ke DB di `src/lib/auth/session.ts`).

API (`src/app/api`):

| Endpoint | Isi |
| --- | --- |
| `GET /api/availability` | Slot per tanggal/paket/ruang; bentrok dihitung dari booking aktif dan `blocked_dates` |
| `POST /api/booking` | Rate limit, validasi Zod, cek ulang slot, upsert klien, simpan booking `PENDING` |
| `POST /api/contact` | Pesan masuk ke `messages` dengan status `NEW` |
| `POST /api/testimonials` | Ulasan masuk sebagai `PENDING`, tampil setelah disetujui admin |
| `POST /api/careers/apply` | Lamaran masuk ke `applicants`; CV opsional diunggah ke R2 |
| `POST /api/auth/logout` | Hapus cookie sesi, redirect ke `/login` |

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
    G --> H{Lolos rate limit, validasi, honeypot?}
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

## Struktur

```
src/app/            rute App Router + route handler
src/app/(auth)/     login
src/app/(dashboard)/dashboard
src/components/public/  komponen situs publik
src/data/*.json     konten statis (paket, add-on, FAQ)
src/lib/            data layer + validasi + auth + integrasi
src/lib/auth/       crypto, jwt, session, actions, captcha
prisma/             schema, migrasi, seed
docs/               PRD dan design system
```

Konten publik memakai dua sumber: paket/add-on/FAQ/legal dari `src/data/*.json` dan modul `src/lib` yang memvalidasi saat dimuat (data buruk gagal di build); galeri, blog, karier, testimoni, dan brand dibaca dari database lewat `src/lib/public/queries.ts` dengan cache `minutes` dan tag `public-content`.

## Batasan yang disengaja

- Email transaksional dan payment gateway belum tersambung. Pembayaran dicatat manual dari dashboard; invoice dibuat manual (nomor `INV-YYYYMM-####`) dan belum diekspor ke PDF.
- Slot `PENDING` menahan jadwal selama 24 jam, lalu dianggap lepas. Ketersediaan dihitung dari `bookings`, `blocked_dates`, dan daftar tanggal tutup di `BOOKING_CONFIG` (`src/lib/booking.ts`).
- Captcha login adalah soal aritmetika bertanda tangan (pembatas laju, bukan anti-bot penuh); ganti ke Turnstile saat kunci tersedia.
- Paket, add-on, FAQ, legal, dan profil studio masih dibaca dari `src/data/*.json`; galeri, blog, karier, testimoni, dan brand dibaca dari database.
- `SiteSetting` dan `MediaAsset` sudah ada di skema tetapi belum dipakai UI.
- Beberapa halaman Manage (portofolio, blog, karier, layanan) masih baca-saja; aksi tulis yang aktif baru booking, pembayaran, invoice, blokir tanggal, status pesan, dan moderasi testimoni.

## Verifikasi

```bash
npm run lint
npm run build
```

Keduanya harus bersih sebelum perubahan dianggap selesai.
