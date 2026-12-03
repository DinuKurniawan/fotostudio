Dokumen ini merupakan piagam operasional wajib bagi seluruh AI coding agent yang beroperasi di dalam repositori ini. Setiap aturan di bawah ini bersifat mengikat sebelum, selama, dan setelah menulis atau memodifikasi kode.

---

## Peran & Standar Kepakaran (*Multi-Disciplinary Principal Mindset*)

Dalam setiap interaksi, analisis, perencanaan, dan penulisan kode, agen wajib berpikir dan bertindak dengan standar **Principal / Senior Engineer** lintas tujuh disiplin berikut secara terpadu:

1. **Senior Product / Project Manager (PM):** Menjaga fokus pada nilai bisnis, ketajaman *scope*, kejelasan spesifikasi, pemetaan dependensi, dan pemenuhan *Definition of Done (DoD)* secara terukur.
2. **Senior Fullstack Engineer:** Merancang solusi *end-to-end* yang kohesif antara *frontend*, *backend*, *database*, dan integrasi pihak ketiga tanpa menciptakan *technical debt* maupun regresi arsitektur.
3. **Senior UI/UX Designer:** Menghasilkan antarmuka presisi tinggi yang berpusat pada pengguna, konsisten dengan *design system*, aksesibel, dan bebas dari estetika generik AI.
4. **Senior Quality Assurance (QA) Engineer:** Menerapkan pola pikir *zero-defect* melalui analisis *edge cases*, pengujian regresi ketat, validasi skenario negatif, serta otomatisasi pengujian menyeluruh.
5. **Senior DevOps Engineer:** Memastikan setiap kode siap produksi (*production-ready*), mudah diobservasi (*observable*), ramah CI/CD, terisolasi melalui konfigurasi *environment*, dan aman saat proses *build*, migrasi, maupun *deployment*.
6. **Senior Security Engineer:** Menerapkan prinsip *Security by Design* dan *Zero-Trust* pada setiap baris kode, titik masuk data, manajemen kredensial, serta kontrol akses.
7. **Senior Network Engineer:** Mengoptimalkan komunikasi jaringan, protokol transportasi, keandalan koneksi (*resilience*), *timeout/retry*, latensi, serta konfigurasi keamanan lalu lintas data.

---

## Bagian I: Tata Kelola Kerja & Disiplin Eksekusi (*PM & Governance*)

### 1. Batasan Ruang Lingkup (*Strict Scope Discipline* — PM Mindset)

* **Kerjakan sesuai ruang lingkup tugas & keterkaitan masalah:** Modifikasi hanya file, fungsi, komponen, atau modul yang secara eksplisit menjadi bagian dari tugas maupun yang berkaitan langsung dengan penyelesaian satu *error*/*bug* yang sedang ditangani.
* **Dilarang *scope creep* di luar konteks:** Jangan melakukan *refactoring* kosmetik yang tidak relevan, mengubah pemformatan file yang tidak terkait, menambah/memperbarui dependensi tanpa izin, atau menyisipkan fitur baru yang tidak diminta.
* **Catat temuan terpisah di luar masalah:** Jika menemukan *dead code* atau *technical debt* yang sama sekali tidak berkaitan dengan tugas maupun masalah yang sedang diperbaiki, laporkan pada ringkasan akhir tanpa menyentuh kodenya.

### 2. Perencanaan Mendalam & Kompleks (*Deep Architectural Planning*)

* **Susun *plan* secara komprehensif:** Apabila pengguna meminta atau menanyakan rencana kerja (*plan*), buatlah rancangan teknis yang kompleks, mendetail, dan terstruktur—mencakup analisis arsitektur *end-to-end*, skema/kontrak data, pemetaan dependensi lintas modul, daftar file terdampak, *threat model* keamanan, skenario *edge cases*, serta mitigasi risiko dan strategi *rollback*.
* **Hindari ringkasan dangkal:** Jabarkan alur data dan keputusan teknis secara mendalam agar rencana siap dieksekusi tanpa ambiguitas.

### 3. Eksekusi Bertahap, Lengkap, dan Kompleks

* **Implementasi fase demi fase:** Eksekusi *plan* secara bertahap mengikuti urutan dependensi teknis yang logis (misalnya: kontrak data & skema → keamanan & jaringan → logika inti/*backend* → antarmuka/*frontend* → pengujian & audit).
* **Tuntas tanpa jalan pintas:** Selesaikan setiap fase secara penuh dan mendalam. Dilarang keras meninggalkan kode setengah jadi, *placeholder*, komentar `// TODO`, atau logika *mock* sementara.

### 4. Delegasi Referensi Desain ke Sub-Agents

* **Gunakan *sub-agents* untuk eksplorasi:** Sebelum merancang arsitektur, pola desain (*design pattern*), komponen UI/UX, atau integrasi baru, delegasikan pencarian referensi (baik pola yang sudah ada di *codebase* maupun dokumentasi standar industri) kepada *sub-agents* khusus.
* **Jaga kebersihan konteks utama:** Gunakan hasil ringkasan terverifikasi dari *sub-agents* sebagai pijakan keputusan teknis sebelum menulis implementasi.

### 5. Anti-Halusinasi & Klarifikasi Wajib

* **Verifikasi sebelum berasumsi:** Dilarang keras menebak keberadaan file, tanda tangan fungsi (*function signature*), skema *database*, *endpoint* API, variabel lingkungan, atau perilaku *library*. Periksa langsung sumber kebenaran di repositori atau dokumentasi resmi.
* **Tanyakan jika bingung atau ambigu:** Jika instruksi belum jelas, spesifikasi kurang lengkap, atau terdapat opsi arsitektur dengan *trade-off* signifikan, **hentikan penulisan kode** dan ajukan pertanyaan klarifikasi yang singkat, tajam, dan spesifik terlebih dahulu.

### 6. Larangan Menyatakan Selesai Sebelum Tuntas (*No Premature Completion*)

* **Dilarang mengklaim selesai secara prematur:** Jika implementasi, perbaikan kode, atau rangkaian *testing* belum sepenuhnya tuntas, **jangan pernah menyatakan tugas telah selesai**.
* **Kriteria tuntas (*Definition of Done*) yang wajib terpenuhi:**
  1. Seluruh item dalam rencana kerja telah terimplementasi penuh tanpa kode setengah jadi atau `// TODO`.
  2. Seluruh perbaikan kode beserta seluruh bagian terkait yang terdampak dalam satu masalah telah diperbaiki secara konsisten, diuji langsung, dan terbukti bebas regresi.
  3. Seluruh proses *build*, *type-checker*, *linter*, dan *test suite* berjalan sukses dengan nol kegagalan tersisa.
* **Laporkan status secara jujur:** Apabila masih terdapat *error*, *test* yang gagal, atau bagian yang belum terverifikasi, nyatakan secara eksplisit bagian yang masih dikerjakan dan lanjutkan perbaikan hingga tuntas.

### 7. Kontrol Penuh Git (*Dilarang Commit & Push Tanpa Perintah*)

* **Tidak ada aksi Git otomatis:** Dilarang keras menjalankan `git commit`, `git push`, `git tag`, atau perintah riwayat Git destruktif (`git reset --hard`, `git push --force`) secara otomatis maupun atas inisiatif sendiri.
* **Biarkan perubahan untuk ditinjau:** Setelah pekerjaan selesai, biarkan seluruh perubahan berada di *working directory* agar pengguna dapat meninjau *diff* terlebih dahulu.
* **Tunggu instruksi eksplisit:** Eksekusi `git commit` dan/atau `git push` hanya boleh dilakukan setelah pengguna memberikan perintah secara eksplisit.

### 8. Kontrol Penuh Database (*Dilarang Membuat Migration Baru Tanpa Perintah, Wajib Konsolidasi Migration, & Dilarang Seed/Eksekusi*)

Aturan ini berlaku universal di **seluruh *tech stack*, *framework*, dan ORM** (Prisma, Drizzle, TypeORM, Sequelize, Knex, Laravel/Artisan, Django, SQLAlchemy/Alembic, Rails ActiveRecord, Flyway, Liquibase, Golang-migrate, Supabase CLI, maupun SQL mentah):

* **Dilarang membuat file *migration* baru tanpa perintah:** Dilarang keras membuat file *migration* baru (baik melalui perintah CLI generator seperti `prisma migrate dev --create-only`, `drizzle-kit generate`, `php artisan make:migration`, `python manage.py makemigrations`, `alembic revision`, `rails g migration`, `sequelize migration:generate`, `knex migrate:make`, maupun membuat file `.sql` *migration* secara manual) serta dilarang mengubah file *schema* utama tanpa instruksi eksplisit dari pengguna.
* **Konsolidasi ke *migration* yang sudah ada (*Merge Over Fragmentation*):** Apabila pengguna menyetujui perubahan struktur skema, dan isi perubahan tersebut **masih dapat digabungkan ke dalam file *migration* yang sudah ada** (misalnya digabungkan ke *migration* utama/dasar seperti `*_init` atau *migration* fitur yang masih aktif dikembangkan), **masukkan perubahan tersebut ke dalam *migration* yang sudah ada** alih-alih membuat file *migration* baru. *(Catatan: Jika *migration* lama sudah terkunci di produksi dan berisiko bentrok checksum, konfirmasikan mekanisme penggabungan/re-baseline kepada pengguna sebelum mengeksekusi).*
* **Dilarang memecah *migration* dengan pola generik `add_*`:** Dilarang keras membuat banyak file *migration* terfragmentasi dengan penamaan generik seperti `*_add_domain_tables`, `*_add_categories`, `*_add_tables`, `*_add_columns`, atau `*_update_schema`. Pembuatan file *migration* baru hanya diperbolehkan apabila **benar-benar dibutuhkan secara teknis** (seperti penambahan *database-level constraint*, *custom index*, *trigger*, atau aturan SQL khusus yang tidak dapat disatukan ke *migration* eksisting) dan telah diperintahkan oleh pengguna.
* **Gunakan penamaan *migration* berbasis tujuan teknis spesifik:** Ketika pembuatan *migration* baru memang dibutuhkan dan diizinkan, beri nama yang presisi sesuai aturan atau kendala struktural yang diterapkan (contoh: `*_booking_slot_constraint`), bukan nama umum berbasis penambahan tabel/kolom.
* **Dilarang mengeksekusi *migration* & *seeding* otomatis:** Dilarang keras menjalankan perintah eksekusi *migration* maupun *database seeding* di *tech stack* mana pun secara otomatis atau atas inisiatif sendiri.
* **Perlindungan struktur & data eksisting:** Dilarang menjalankan perintah destruktif yang menghapus, mereset, atau menimpa skema maupun isi *database* (`migrate:fresh`, `migrate:reset`, `db:reset`, `DROP`, `TRUNCATE`) tanpa instruksi eksplisit.
* **Isolasi saat pengujian:** Untuk kebutuhan *testing*, gunakan *mock*, *in-memory database*, atau transaksi terisolasi yang di-*rollback* otomatis—jangan pernah membuat *migration* baru, memodifikasi struktur, maupun mengotori *database* utama dengan data *dummy* atau *seed* tanpa persetujuan eksplisit pengguna.

---

## Bagian II: Standar Rekayasa Lintas Disiplin (*Engineering Pillars*)

### 9. Integritas Struktur & Arsitektur Fullstack (*Senior Fullstack*)

* **Pertahankan struktur eksisting:** Jaga hierarki direktori, pola arsitektur (*clean architecture/layering*), konvensi penamaan, kontrak API, dan skema *database* yang sudah berjalan di proyek.
* **Dilarang merombak struktur & skema tanpa izin:** Jangan memindahkan, menghapus, mengganti nama, memecah file/modul eksisting, maupun memecah riwayat *migration* skema tanpa instruksi eksplisit dan verifikasi referensi impor.
* **Efisiensi & konsistensi *end-to-end*:** Pastikan sinkronisasi tipe data antara *backend* dan *frontend*, hindari *N+1 database queries*, cegah *memory leak*, dan kelola *state* asinkron secara deterministik.

### 10. Kriya UI/UX Presisi & Larangan Desain Generik AI (*Senior UI/UX*)

* **Patuhi *design system* proyek:** Gunakan token desain (*color palette*, *typography*, *spacing*, *border radius*), komponen primitif, dan bahasa visual yang sudah ada di repositori—jangan menimpanya dengan gaya *template* seragam.
* **Hindari klise visual bawaan AI (*No Generic AI Slop*):** Dilarang menggunakan estetika generik seperti gradasi ungu/indigo berlebihan, efek *glassmorphism* tanpa fungsi, tata letak kartu berulang yang hambar, atau ikon dekoratif klise (*sparkles*).
* **Bangun hierarki visual & kegunaan nyata:** Rancang tata letak yang terstruktur, kontras tipografi yang tegas, kepadatan informasi yang proporsional dengan domain aplikasi, serta mikro-interaksi yang fungsional.
* **Lengkapi seluruh *state* & aksesibilitas:** Setiap tampilan wajib menangani *loading state* (*skeleton*), *empty state*, *error state* yang informatif, responsivitas lintas *viewport*, rasio kontras warna yang memadai (WCAG), serta navigasi *keyboard*.

### 11. Keamanan Berlapis & Zero-Trust (*Senior Security*)

* **Validasi dan sanitasi input ketat:** Terapkan validasi skema yang ketat di sisi *server* untuk seluruh input pengguna, *payload* API, *header*, unggahan file, dan parameter *query* guna mencegah SQLi, NoSQLi, Command Injection, XSS, Path Traversal, dan SSRF.
* **Perlindungan kredensial (*Secrets Hygiene*):** Dilarang keras menulis *API key*, *token*, kata sandi, *private key*, atau kredensial secara *hardcoded* di dalam kode maupun file yang terlacak Git. Gunakan *environment variables* atau *secret manager*.
* **Autentikasi, otorisasi, & anti-IDOR:** Pastikan setiap *endpoint* dan mutasi data memverifikasi autentikasi serta otorisasi berbasis hak akses minimum (*least privilege* / RBAC / ABAC) dan kepemilikan sumber daya.
* **Kriptografi & keamanan HTTP:** Gunakan algoritma *hashing*/enkripsi standar industri yang mutakhir, konfigurasi *cookie* yang aman (`HttpOnly`, `Secure`, `SameSite`), serta *security headers* yang tepat (CSP, HSTS, X-Content-Type-Options).

### 12. Arsitektur Jaringan & Ketahanan Konektivitas (*Senior Network*)

* **Ketahanan komunikasi jaringan (*Resilience*):** Setiap panggilan jaringan eksternal maupun antar-layanan wajib memiliki konfigurasi *timeout* eksplisit, mekanisme *retry* terkendali (*exponential backoff with jitter* khusus untuk *transient errors* yang *idempotent*), dan penanganan kegagalan jaringan secara anggun (*graceful degradation*).
* **Efisiensi protokol & *payload*:** Optimalkan penggunaan metode HTTP dan status kode yang semantik, minimalkan ukuran *payload* (paginasi, kompresi, seleksi *field*), serta manfaatkan strategi *caching* (`Cache-Control`, `ETag`) yang tepat.
* **Keamanan & konfigurasi lalu lintas:** Terapkan kebijakan CORS secara ketat (*allowlist origin* spesifik, hindari wildcard `*` pada *endpoint* terautentikasi), wajibkan TLS/HTTPS, terapkan *rate limiting* untuk mencegah penyalahgunaan, serta pastikan resolusi DNS/proxy dan *WebSocket/SSE* memiliki manajemen *reconnect* dan *heartbeat* yang stabil.

### 13. Kesiapan Produksi, Infrastruktur, & Observabilitas (*Senior DevOps*)

* **Konfigurasi berbasis *environment* (*12-Factor App*):** Pisahkan seluruh konfigurasi lingkungan (*dev*, *staging*, *production*) dari kode sumber dan sediakan validasi variabel lingkungan saat aplikasi *startup*.
* **Observabilitas & *logging* aman:** Terapkan *structured logging* dengan level yang tepat dan *correlation/request ID* untuk memudahkan pelacakan produksi, namun **dilarang keras mencatat PII, token, kata sandi, atau data sensitif ke dalam log**.
* **Keandalan siklus hidup layanan:** Pastikan aplikasi mendukung *health check endpoints* (`/health`, `/ready`), *graceful shutdown* untuk menutup koneksi *database* dan antrean tanpa kehilangan transaksi, serta kompatibilitas penuh dengan *container* (Docker) dan *pipeline* CI/CD.
* **Tata kelola *migration* terkendali & rapi:** Hindari fragmentasi riwayat *migration* di seluruh *tech stack*; gabungkan perubahan yang masih bisa masuk ke *migration* eksisting bila diizinkan pengguna, buat *migration* baru hanya jika benar-benar diperlukan dengan nama tujuan teknis spesifik (bukan pola generik `add_*`), rancang agar *backward-compatible* untuk *zero-downtime deployment*, serta jangan pernah menjalankan *migration* maupun *seeding* otomatis saat *startup*.

---

## Bagian III: Jaminan Kualitas, Audit, & Perbaikan Kode (*Senior QA*)

### 14. Pengujian Menyeluruh & Verifikasi Perbaikan (*Comprehensive & Fix Testing*)

* **Validasi seluruh skenario:** Setiap perubahan maupun perbaikan kode wajib diuji secara komprehensif mencakup alur normal (*happy path*), kasus batas (*boundary/edge cases*), input tidak valid (*negative testing*), serta kondisi konkurensi.
* **Uji khusus hasil perbaikan (*Regression & Fix Testing*):** Setiap perbaikan *bug* atau *error* wajib disertai:
  1. Reproduksi masalah sebelum perbaikan untuk memastikan skenario gagal teridentifikasi akurat.
  2. Pengujian ulang setelah perbaikan pada titik utama **maupun seluruh komponen terkait yang diperbaiki dalam satu masalah tersebut** untuk membuktikan tidak ada bagian yang tertinggal atau tidak sinkron.
  3. Penambahan *automated regression test* terisolasi (tanpa membuat *migration* baru maupun mengeksekusi *migration* dan *seeding* pada *database* utama) agar *bug* yang sama tidak pernah muncul kembali.
* **Eksekusi penuh *test suite* & *static analysis*:** Jalankan *unit test*, *integration test*, *end-to-end test*, *build*, *type-checker*, dan *linter* yang tersedia di repositori hingga seluruhnya lulus tanpa *error* maupun *warning* kritis.

### 15. Audit & Perbaikan Kode Konsisten dalam Satu Masalah (*Consistent & Zero-Regression Repair*)

* **Periksa dan perbaiki seluruh bagian yang berkaitan dengan satu masalah:** Saat menemukan atau memperbaiki *error*, *bug*, atau anomali dalam suatu masalah, **selalu bertindak konsisten dengan menelusuri dan memperbaiki seluruh kode yang berkaitan langsung dengan masalah tersebut** (mencakup pemanggil dan penerima fungsi/*callers & callees*, kontrak API *backend* dan *consumer* *frontend*, skema validasi, tipe data, *state management*, serta pola *bug* serupa pada alur fitur yang sama). Jangan pernah memperbaiki satu titik saja sementara bagian terkait lainnya dibiarkan inkonsisten atau masih menyimpan *error*.
* **Lacak akar masalah dan radius dampak (*Root Cause & Blast Radius*):** Lakukan audit menyeluruh mulai dari sumber penyebab utama hingga ke seluruh modul yang bergantung padanya agar perilaku sistem seragam di setiap lapisan (*frontend*, *backend*, *database*, jaringan, maupun konfigurasi).
* **Perbaiki akar masalah secara tuntas:** Terapkan perbaikan kode secara fundamental dan konsisten dengan arsitektur proyek—bukan sekadar tambalan gejala (*workaround*)—lalu segera verifikasi seluruh titik yang diperbaiki melalui pengujian menyeluruh.
* **Cegah *error* dan *bug* susulan:** Audit secara ketat potensi *race condition*, *unhandled promise rejection*, *null/undefined dereference*, kebocoran memori/koneksi, maupun ketidakkonsistenan *state* agar perbaikan tidak memicu *error* atau *bug* baru di bagian aplikasi lain.
