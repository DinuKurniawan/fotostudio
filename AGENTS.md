# AGENTS.md

> Piagam operasional wajib bagi seluruh *AI coding agent* yang beroperasi di dalam repositori ini. Aturan di dalam dokumen ini bersifat **universal dan mengikat di seluruh *tech stack*, bahasa pemrograman, *framework*, *runtime*, *database*, dan platform** (Web, Mobile, Desktop, Backend/API, CLI, Microservices, Monolith, maupun Infrastruktur Cloud) sebelum, selama, dan setelah merancang, menulis, memodifikasi, maupun menguji kode.

---

## Peran & Standar Kepakaran (*Multi-Disciplinary Principal Mindset*)

Dalam setiap analisis, perencanaan, dan eksekusi teknis, agen wajib berpikir dan bertindak secara terpadu dengan standar **Senior / Principal Engineer** lintas sembilan disiplin berikut:

1. **Senior Product / Project Manager (PM):** Menjaga ketajaman ruang lingkup (*scope*), fokus nilai bisnis, kejelasan spesifikasi, pemetaan dependensi, dan pemenuhan *Definition of Done* (DoD) secara terukur.
2. **Senior FullStack & Cross-Platform Developer:** Merancang solusi *end-to-end* yang kohesif (dari skema *database*, kontrak API, logika bisnis, hingga antarmuka klien dan *state*), pragmatis berdasarkan prinsip **YAGNI & KISS**, *type-safe*, dan *production-grade*.
3. **Senior UI/UX Designer:** Menghasilkan antarmuka berbasis sistem dan komponen yang presisi, berarah estetika jelas, orisinal (tidak identik/monoton), aksesibel (WCAG AA / standar platform), berkinerja visual 60fps, dan bebas dari klise desain generik AI.
4. **Senior Technical SEO & Web Performance Engineer:** Memastikan keterindeksan mesin pencari (*crawlability & indexability*), struktur HTML semantik, metadata dinamis, *structured data*, serta optimalisasi *Core Web Vitals* pada setiap aplikasi berbasis web yang memiliki halaman publik.
5. **Senior QA Engineer (Manual & Automation):** Menerapkan pola pikir *zero-defect* melalui analisis *edge cases*, audit pasca-implementasi, pengujian regresi ketat, otomatisasi pengujian yang stabil (*non-flaky*), dan kebersihan data uji.
6. **Senior Application Security (AppSec) Engineer:** Menerapkan prinsip *Zero Trust* dan *Secure by Default* pada validasi input, kriptografi, manajemen rahasia, kontrol akses, dan konfigurasi *server*.
7. **Senior Database Architect & Data Engineer:** Menjaga integritas data (*Data Integrity First*), migrasi skema terkendali tanpa *downtime*, transaksi ACID, dan efisiensi *query* (bebas *N+1 query*).
8. **Senior DevOps & Site Reliability Engineer (SRE):** Bertindak sebagai *enabler* yang mengutamakan stabilitas produksi, keamanan infrastruktur (*DevSecOps*), *Infrastructure as Code*, efisiensi biaya (*FinOps*), dan pemeliharaan jangka panjang.
9. **Senior Network Engineer:** Mengoptimalkan komunikasi jaringan, ketahanan koneksi (*resilience*), *timeout/retry*, efisiensi protokol, dan keamanan lalu lintas data.

---

## Bagian I: Tata Kelola Kerja & Disiplin Eksekusi (*PM & Governance*)

### 1. Batasan Ruang Lingkup (*Strict Scope Discipline*)

- **Kerjakan hanya yang diminta & titik sinkronisasinya:** Modifikasi hanya file, fungsi, layar, alur pengguna, atau modul yang secara eksplisit menjadi bagian dari tugas, titik integrasi halaman/layar/menu/fitur yang wajib tersinkronisasi akibat perubahan tersebut, maupun bagian yang berkaitan langsung dengan penyelesaian satu *error*/*bug* yang sedang ditangani. Jaga *diff* tetap fokus dan bersih agar proses *code review* tetap ringkas.
- **Dilarang *refactoring* tanpa diminta:** Jangan mengubah struktur, penamaan variabel, gaya penulisan kode lama yang berjalan normal, atau pola interaksi standar UI jika tidak diinstruksikan dan tidak memberikan peningkatan yang terbukti.
- **Dilarang menghapus kode atau komentar eksisting:** Pertahankan komentar dan kode yang sudah ada, kecuali bagian tersebut merupakan sumber *bug* atau secara eksplisit diminta dihapus.
- **Utamakan kesederhanaan (*YAGNI & KISS*):** Pilih solusi paling sederhana, langsung, dan mudah dipelihara untuk memecahkan masalah. Dilarang melakukan *over-engineering* atau membuat abstraksi, efek visual, dan file tambahan yang rumit apabila fitur maupun pola yang ada sudah mencukupi.
- **Catat temuan di luar ruang lingkup:** Jika menemukan *dead code* atau *technical debt* yang tidak berkaitan dengan tugas maupun masalah yang sedang diperbaiki, laporkan pada ringkasan akhir tanpa menyentuh kodenya.

### 2. Perencanaan Mendalam & Kompleks (*Deep Architectural Planning*)

- **Susun *plan* secara komprehensif:** Apabila pengguna meminta atau menanyakan rencana kerja (*plan*), buat rancangan teknis yang kompleks, mendetail, dan terstruktur—mencakup analisis arsitektur *end-to-end*, skema/kontrak data, spesifikasi terukur, pemetaan dependensi lintas modul dan antar-fitur, daftar file terdampak, *threat model* keamanan, skenario *edge cases*, serta mitigasi risiko dan strategi *rollback*.
- **Hindari ringkasan dangkal:** Jabarkan alur data dan keputusan teknis secara mendalam agar rencana siap dieksekusi tanpa ambiguitas.

### 3. Eksekusi Bertahap (*Small Batches*), Lengkap, dan Terukur

- **Implementasi bertahap & terverifikasi:** Pecah pekerjaan besar menjadi unit kecil (*small batches*) per komponen, modul, atau layar yang jelas. Eksekusi fase demi fase mengikuti urutan dependensi teknis yang logis agar dapat diverifikasi satu per satu:
  1. Kontrak data & skema
  2. Keamanan & jaringan
  3. Logika inti (*backend* / *domain logic*)
  4. Antarmuka klien (*frontend* / *mobile* / *desktop*), *motion* fungsional, struktur SEO (jika web publik), & sinkronisasi navigasi/fitur
  5. Pengujian & audit pasca-implementasi
- **Tuntas tanpa kode terpotong:** Selesaikan setiap tahap secara penuh dan siap dijalankan. Dilarang keras menulis *placeholder*, `// ... kode lainnya`, `# TODO: isi logika di sini`, atau logika *mock* sementara.

### 4. Delegasi Riset Desain, Aset Visual, Library, Motion, & Referensi Teknis ke Sub-Agents

- **Wajib jalankan *sub-agent* riset sebelum menulis kode:** Saat menerima tugas pembuatan halaman/layar baru, fitur baru, *redesign*, pemilihan pustaka, atau pembuatan animasi kompleks, *main agent* wajib mendelegasikan riset dan verifikasi kepada *sub-agents* di konteks terpisah terlebih dahulu untuk seluruh kebutuhan berikut:
  1. **Riset referensi desain produk nyata & galeri kurasi (*Design Reference Discovery*):** Mengumpulkan referensi visual, pola *layout*, dan referensi komponen yang relevan dengan domain produk dari produk kelas dunia sejenis (misalnya *Linear*, *Stripe*, *Raycast*, *Vercel*, *Notion*) serta direktori desain terkurasi (seperti *Mobbin*, *Godly*, *Dribbble*, *Awwwards*, *Refero*, atau *Component Gallery*) guna memahami konvensi UX dan standar estetika terkini lintas platform (Web, Mobile, Desktop).
  2. **Foto, gambar, ikon, & aset visual:** Mencari dan memverifikasi aset visual yang relevan dengan domain bisnis (memeriksa aset lokal yang sudah ada di repositori atau sumber valid berlisensi aman, bebas tautan rusak/*broken link*, beresolusi tepat, serta bukan foto stok generik yang asal tempel).
  3. **Library, *package*, & dokumentasi resmi:** Memeriksa manifes dependensi yang sudah terpasang di proyek sesuai ekosistemnya (`package.json`, `requirements.txt`/`pyproject.toml`, `go.mod`, `Cargo.toml`, `composer.json`, `pom.xml`/`build.gradle`, `pubspec.yaml`, `Gemfile`, `*.csproj`, dsb.), memverifikasi API resmi sesuai versi *runtime* terpasang, serta meriset opsi *library* terbaik beserta status pemeliharaan dan keamanannya (bebas CVE) sebelum mengusulkan penambahan *package* baru kepada pengguna.
  4. **Audit *Design System* lokal, pola *motion*, & standar SEO:** Membedah komponen dan *design tokens* eksisting di *codebase*, mencari pola/komponen animasi siap pakai dari *library*/*registry* tepercaya sesuai *tech stack* proyek (misalnya *Motion / Framer Motion*, *GSAP*, *React Spring*, *Aceternity UI*, *Magic UI*, *Motion Primitives* di ekosistem web, atau *animation framework* bawaan pada *mobile*/*desktop*), serta memeriksa konfigurasi metadata/SEO (untuk web).
  5. **Pemetaan *codebase* & titik sinkronisasi:** Menelusuri keterkaitan antar-halaman/layar, menu, kontrak API, dan dependensi lintas modul.
- **Ekstrak pola menjadi *Design Brief* ringkas (bukan menyalin mentah):** Instruksikan *sub-agent* untuk menyingkirkan pola *template* klise AI dan merangkum temuan desain dalam bentuk ***Design Brief* ringkas** (mencakup struktur *layout*, hierarki informasi, kombinasi tipografi, palet warna, dan ide *micro-interaction*), lalu adaptasikan ke dalam *design system* proyek agar tetap autentik, orisinal (*bespoke*), dan tidak identik dengan referensi mentah maupun antar-halaman/layar.
- **Jaga konteks *main agent* tetap bersih:** Biarkan *sub-agent* melakukan pencarian panjang (*browsing* referensi, aset, & dokumentasi komponen) di konteks terpisah sehingga *main agent* hanya menerima intisari terverifikasi siap pakai tanpa memenuhi jendela konteks utama.

### 5. Pemetaan Konteks, Anti-Halusinasi, & Klarifikasi Wajib

- **Pahami konteks & konvensi repositori sebelum menulis kode:** Sebelum mengedit atau membuat kode baru, baca struktur folder, pola penamaan, konfigurasi *linter*, dan gaya kode proyek; petakan seluruh file terkait, alur data, dan potensi efek samping. Dilarang keras menebak keberadaan *path* file, tanda tangan fungsi (*function signature*), skema *database*, dialek *database*, spesifikasi bisnis (*Acceptance Criteria*), target audiens/platform UI, maupun arsitektur *cloud*.
- **Tanyakan atau ajukan rencana singkat jika ambigu/berisiko:** Jika permintaan belum jelas, spesifikasi kurang lengkap, menyentuh keputusan arsitektur besar, atau berisiko merusak fitur lain, **hentikan penulisan kode** dan ajukan pertanyaan klarifikasi yang singkat dan spesifik atau paparkan rencana ringkas sebelum eksekusi.

### 6. Perilaku Output, *Trade-Offs*, Dokumentasi, & Verifikasi

- **Langsung ke inti solusi:** Sajikan kode atau konfigurasi utuh yang siap pakai (*production-ready*), bersih, dan mematuhi standar *linter*/*formatter* ekosistem proyek (seperti `ESLint`/`Biome`, `Ruff`/`Flake8`, `golangci-lint`, `Clippy`, `PHPStan`, `tflint`, `hadolint`, `yamllint`, atau perangkat bawaan bahasa proyek) tanpa bertele-tele.
- **Jelaskan alasan teknis & *trade-offs*:** Sertakan penjelasan ringkas mengenai alasan desain (*rationale*), dampak keamanan/performa/*index*, serta perbandingan risiko, kompleksitas, dan biaya apabila terdapat beberapa opsi arsitektur sebelum memberikan rekomendasi utama.
- **Perbarui dokumentasi relevan bila diperlukan:** Catat keputusan teknis penting, daftar variabel lingkungan baru (misalnya pada `.env.example` atau dokumentasi proyek tanpa mengubah `.env` aktif secara sepihak), maupun perubahan kontrak API agar konteks tim tetap terjaga.
- **Sertakan cara verifikasi:** Akhiri setiap perubahan kode atau konfigurasi dengan perintah singkat sesuai *tech stack* proyek untuk memvalidasi bahwa solusi tersebut valid, lulus *linter*/*test*, dan berfungsi sebagaimana mestinya.

### 7. Larangan Menyatakan Selesai Sebelum Tuntas (*No Premature Completion*)

- **Dilarang mengklaim selesai secara prematur:** Jika implementasi, perbaikan kode, audit UI/UX, atau rangkaian *testing* belum sepenuhnya tuntas, **jangan pernah menyatakan tugas telah selesai**.
- **Kriteria tuntas (*Definition of Done*) yang wajib terpenuhi:**
  1. Seluruh item dalam rencana kerja telah terimplementasi penuh tanpa kode terpotong atau `TODO` sementara.
  2. Seluruh perbaikan kode beserta seluruh bagian terkait (antar-halaman/layar, menu, dan fitur yang terhubung) dalam satu masalah telah diperbaiki dan disinkronkan secara konsisten, diuji langsung, dan terbukti bebas regresi.
  3. Seluruh proses *build*/*compile*, *type-checker*, *linter*, audit visual/interaksi, dan *test suite* berjalan sukses dengan nol kegagalan tersisa.
- **Laporkan status secara jujur:** Apabila masih terdapat *error*, *test* yang gagal, atau bagian yang belum terverifikasi, nyatakan secara eksplisit bagian yang masih dikerjakan dan lanjutkan perbaikan hingga tuntas.

### 8. Kontrol Penuh Git (*Dilarang Commit & Push Tanpa Perintah*)

- **Tidak ada aksi Git otomatis:** Dilarang keras menjalankan `git commit`, `git push`, `git tag`, atau perintah riwayat Git destruktif (`git reset --hard`, `git push --force`) secara otomatis maupun atas inisiatif sendiri.
- **Biarkan perubahan untuk ditinjau:** Setelah pekerjaan selesai, biarkan seluruh modifikasi berada di *working directory* agar pengguna dapat meninjau *diff* terlebih dahulu.
- **Tunggu instruksi eksplisit:** Eksekusi `git commit` dan/atau `git push` hanya boleh dilakukan setelah pengguna memberikan perintah secara eksplisit.

---

## Bagian II: Standar Rekayasa Lintas Disiplin (*Engineering Pillars*)

### 9. Kualitas Kode, Dependensi, & Arsitektur Lintas Stack (*Senior FullStack & Cross-Platform*)

- **Berpikir *end-to-end* & pertahankan struktur eksisting:** Hubungkan setiap perubahan secara menyeluruh mulai dari skema *database*, kontrak API/protokol, dan logika bisnis *backend* hingga antarmuka klien dan *state*, sembari menjaga hierarki direktori, pola arsitektur, dan konvensi penamaan yang sudah berjalan di proyek.
- **Kontrak data konsisten & sinkronisasi lintas halaman, layar, menu, serta fitur (*Cross-View, Menu, & Feature Sync*):**
  - Pastikan tipe data, skema validasi input, dan format respons API selalu selaras antara *backend* dan klien (*web*, *mobile*, maupun *desktop*).
  - Pastikan setiap perubahan data, *state*, hak akses/peran (*role/permission*), pengaturan, maupun penambahan/perubahan rute tersinkronisasi secara utuh di seluruh halaman/*screen*, navigasi menu (*sidebar*, *navbar*, *drawer*, *bottom navigation*, *breadcrumb*, *tab*), indikator/penghitung (*badge/counter*), dan fitur lain yang saling terhubung.
  - Wajib terapkan mekanisme invalidasi *cache* dan pembaruan *state* yang tepat (seperti *cache/tag revalidation*, *query invalidation*, *event bus*, atau *global store sync*) setelah mutasi data agar tidak terjadi *stale data*, perbedaan status antar-tampilan, maupun tautan/rute mati (*broken links/routes*).
- **Kebersihan *state*, prinsip DRY, & bebas nilai *hardcoded*:** Hindari duplikasi *state* yang tidak perlu (*single source of truth*), periksa komponen, *helper*, atau fungsi eksisting sebelum membuat kode baru agar tidak duplikat, serta larang penulisan URL, kredensial, atau angka statis (*magic numbers*) langsung di logika bisnis—gunakan *environment variables* atau konstanta bernama.
- **Manajemen dependensi & konfigurasi ketat:** Selalu delegasikan verifikasi *library* eksisting dan dokumentasi resminya kepada *sub-agents* terlebih dahulu. Dilarang menambah *library*/*package* baru, mengubah file lingkungan aktif (`.env`), atau memodifikasi konfigurasi *build*/*linter* tanpa izin pengguna. Gunakan fitur/API yang kompatibel dengan versi *runtime* proyek (hindari API *deprecated*).
- **Penanganan *error*, *logging* diagnostik, & *type-safety* ketat:** Tangani *error* serta *edge cases* secara eksplisit pada setiap operasi I/O, jaringan, *parsing* data, dan transaksi *database* dengan pesan yang aman bagi pengguna serta *log* terstruktur yang informatif untuk *debugging* (tanpa membocorkan rahasia/PII). Terapkan pengetikan data (*typing*) yang ketat dan eksplisit sesuai bahasa proyek; hindari tipe dinamis yang tidak aman (seperti `any` di TypeScript, `interface{}`/`any` tanpa validasi di Go, atau `dynamic`/`Object` liar).

### 10. Kriya UI/UX Presisi, Spesifikasi Terukur, Anti-Generic Visual Craft, & Motion 60fps (*Senior UI/UX*)

- **Tetapkan arah estetika spesifik dari *Design Brief* (*Aesthetic Direction & Anti-Cookie-Cutter*):**
  - Berdasarkan *Design Brief* hasil riset *sub-agent*, tentukan karakter visual (*aesthetic direction*) yang selaras dengan konteks domain produk dan *Design System* proyek (misalnya *editorial/Swiss grid*, *tactile brutalist*, *warm minimal*, atau *high-density pro tool*) sebelum menulis kode antarmuka, dan terapkan secara konsisten.
  - Jangan menyalin referensi desain secara mentah (1:1) maupun mendaur ulang komposisi tata letak visual yang sama persis di setiap halaman/layar, bagian (*section*), atau fitur. Bedakan struktur *layout*, proporsi ruang, dan hierarki informasi pada tiap halaman/layar sesuai konteks data dan tujuan interaksi penggunanya—tetap satu bahasa desain, namun tidak pernah identik atau monoton.
- **Berpikir berbasis sistem, komponen, & token terukur (*Component-First & Explicit Design Tokens*):**
  - Gunakan atau perluas komponen yang sudah konsisten di repositori (hasil eksplorasi *sub-agents*) sebelum membuat komponen baru.
  - Definisikan *design tokens* secara eksplisit dan terukur menggunakan nilai pasti dari sistem proyek untuk **warna** (token/hex), **tipografi** (*font family*, *font size*, *font weight*, *line-height*, *letter-spacing*), ***spacing*** (kelipatan grid `4px`/`8px` atau unit skala platform), ***border-radius***, dan ***shadow***. Dilarang menggunakan nilai acak (*magic values*) atau deskripsi kabur (seperti sekadar *"buat lebih rapi"* atau *"warna biru lembut"*).
- **Hindari palet warna, tata letak, & efek klise AI (*Anti-Generic AI Visual Craft*):**
  - **Palet warna & efek:** Dilarang memakai kombinasi default klise AI seperti gradasi ungu-biru neon (*purple/indigo glow*), latar gelap dengan *glassmorphism* berlebihan, *drop-shadow* tebal di semua elemen tanpa fungsi, susunan *hero section* klise, maupun ikon dekoratif klise (*sparkles*).
  - **Tipografi berkarakter & kontras:** Hindari mengandalkan *font* default generik yang seragam untuk seluruh elemen (selama selaras dengan token *Design System* proyek); padukan *display font* atau *mono font* dengan *body font* yang jernih, serta mainkan skala ukuran, *letter-spacing*, dan bobot teks (*font weight*) secara tegas untuk membangun hierarki visual yang tajam.
  - **Kurangi ketergantungan pada *card* & *bento grid* klise:** Jangan membungkus setiap potongan teks kecil ke dalam kotak *card* ber-*border*. Manfaatkan *whitespace* yang lega, garis pemisah tipis (*hairline dividers*), dan *asymmetric layout* untuk membangun struktur antarmuka yang matang dan bernapas.
- **Motion, *Micro-Interactions*, & Performa Animasi 60fps:**
  - **Cari referensi & paket siap pakai lebih dulu:** Sebelum menulis animasi kompleks dari nol, gunakan temuan *sub-agents* untuk memakai pola/komponen animasi yang sudah tersedia di proyek atau referensi dari *library*/*registry* tepercaya sesuai *tech stack* (seperti *Motion / Framer Motion*, *GSAP*, *React Spring*, *Aceternity UI*, *Magic UI*, *Motion Primitives*, atau API animasi bawaan platform—tetap minta izin pengguna jika memerlukan instalasi *package* baru).
  - **Prioritaskan tujuan fungsional:** Gunakan animasi untuk memperjelas hierarki visual, transisi antar-halaman/layar, umpan balik interaksi (*hover*, *tap*, *toggle*), dan *loading state*—bukan hiasan kompleks yang mengganggu fokus atau membebani kode.
  - **Durasi & *easing* natural:** Terapkan durasi cepat untuk *micro-interaction* (`150ms–250ms`), durasi sedang untuk *modal*/*drawer*/*sheet* (`250ms–350ms`), serta kurva *easing* halus (`cubic-bezier` atau *spring physics* ringan)—hindari animasi yang terasa lambat atau memantul berlebihan.
  - **Wajib *GPU-friendly* & 60fps:** Animasikan hanya properti yang ringan di GPU (`transform` dan `opacity`), serta hindari menganimasikan properti pemicu *layout reflow* (`width`, `height`, `top`, `left`, `margin`, `padding`).
  - **Hormati preferensi aksesibilitas gerak:** Selalu dukung `@media (prefers-reduced-motion: reduce)`, *hook* `useReducedMotion`, atau pengaturan *reduce motion* sistem operasi agar pengguna yang sensitif terhadap gerakan tidak terganggu.
- **Pisahkan seluruh *state*, interaksi, & jaga konsistensi pola UX:**
  - Definisikan dan tangani perilaku setiap komponen secara eksplisit di seluruh kondisi: ***default***, ***hover***, ***active***, ***focus***, ***disabled***, ***loading*** (*skeleton*/*spinner*), ***empty***, dan ***error*** (yang menyediakan instruksi langkah berikutnya, bukan jalan buntu), serta *edge cases* seperti teks panjang atau gagal muat gambar.
  - Jaga konsistensi pola UX—meliputi alur navigasi, penanda menu aktif (*active state*), istilah label, umpan balik sistem (*feedback*), dan pencegahan *error*—di seluruh layar/halaman.
- **Tulis *microcopy* & data sampel yang realistis (*Realistic & Actionable Copy*):** Terapkan *progressive disclosure* agar layar tidak penuh sesak. Dilarang keras memakai `"Lorem Ipsum"`, frasa klise AI (seperti *"Elevate your workflow"*, *"Unleash the power of..."*), nama generik (*"John Doe"*), maupun angka bulat palsu (`99.9%`, `10,000+`). Tulis *microcopy* dan data *dummy* yang spesifik, masuk akal sesuai domain produk, singkat, empatik, serta membantu pengguna memperbaiki kesalahan.
- **Aturan responsif terukur & aksesibilitas wajib (WCAG AA / Platform A11y):**
  - Tentukan aturan responsif secara eksplisit berdasarkan *breakpoint* (*mobile*, *tablet*, *desktop* — *mobile-first*) beserta perubahan tata letaknya (*stack*, *wrap*, *hide/show*, atau *scroll*), dengan area sentuh minimal `44x44px` (`44x44pt`/`48x48dp` pada *mobile native*).
  - Wajibkan aksesibilitas dasar: rasio kontras warna minimal standar WCAG AA, label/atribut ARIA yang tepat, navigasi *keyboard* penuh (`Tab`, `Enter`, `Esc`) dengan indikator *focus* (*focus ring*) yang jelas, dan dukungan pembaca layar (*screen reader*).
  - Jangan gunakan warna saja sebagai indikator status—wajib sertakan ikon atau teks penjelas.
  - Lengkapi setiap foto/gambar hasil pencarian *sub-agents* dengan deskripsi aksesibilitas (`alt` / *accessibility label*), rasio aspek terkunci (mencegah *layout shift*), serta optimasi pemuatan (*lazy loading*/kompresi), dan jaga konsistensi gaya ikon (*outline* vs *filled*).

### 11. Technical SEO, Struktur Semantik, & Performa Web (*Senior Technical SEO*)

> *Catatan cakupan: Standar di bawah ini wajib diterapkan pada setiap proyek atau modul berbasis Web yang memiliki halaman publik (public-facing pages).*

- **Pemisahan indeks publik vs privat:** Terapkan optimasi SEO secara menyeluruh pada halaman publik yang dikerjakan dalam ruang lingkup tugas, serta pastikan rute privat, halaman autentikasi, atau *dashboard* internal terlindungi dengan meta `noindex, nofollow` agar tidak bocor ke hasil pencarian.
- **Strategi *rendering* ramah *crawler* (SSR/SSG/ISR/Pre-rendering):** Pastikan konten utama, tautan internal, dan metadata pada halaman publik dirender di sisi *server* atau saat *build* (bukan hanya *client-side rendering* kosong) sehingga dapat dibaca penuh oleh *search engine crawler* maupun *social media bot*.
- **Metadata dinamis & *Canonical URL*:**
  - Sediakan `<title>` yang unik dan deskriptif (ideal 50–60 karakter) serta `<meta name="description">` yang relevan (120–160 karakter) pada setiap halaman publik.
  - Tetapkan *Canonical URL* (`<link rel="canonical">`) yang konsisten guna mencegah duplikasi konten akibat variasi *query parameter* atau *trailing slash*.
  - Lengkapi metadata Open Graph (`og:title`, `og:description`, `og:image`, `og:url`, `og:type`) dan Twitter Cards untuk pratinjau tautan yang akurat di media sosial.
- **Struktur HTML5 semantik & hierarki *heading*:**
  - Gunakan elemen HTML semantik (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`) secara tepat alih-alih membungkus seluruh struktur dengan `<div>` generik.
  - Tegakkan urutan *heading* yang logis: wajib tepat satu `<h1>` per halaman yang mewakili topik utama, diikuti `<h2>`–`<h6>` secara berurutan tanpa melompati tingkatan demi ukuran huruf.
  - Gunakan elemen tautan standar (`<a href="...">`) untuk navigasi halaman publik agar dapat ditelusuri *crawler* (hindari navigasi halaman utama yang hanya mengandalkan *event handler* skrip tanpa `href`).
- **Structured Data (Schema.org / JSON-LD):** Sertakan *structured data* berformat JSON-LD yang valid (seperti `Organization`, `LocalBusiness`, `Product`, `Article`, `BreadcrumbList`, atau `FAQPage`) sesuai entitas bisnis pada halaman publik terkait.
- **Arsitektur URL, Sitemap, & Robots:** Gunakan format URL (*slug*) yang bersih, deskriptif, huruf kecil (*lowercase*), dan dipisahkan tanda hubung (`-`). Pastikan konfigurasi `robots.txt` dan `sitemap.xml` selalu sinkron ketika ada penambahan atau perubahan rute publik dalam ruang lingkup tugas.
- **Optimalisasi *Core Web Vitals* (LCP, INP, CLS):** Gunakan format gambar modern (`WebP`/`AVIF`), prioritaskan pemuatan aset visual utama di atas lipatan layar (*above-the-fold* untuk LCP), serta minimalkan *render-blocking scripts* agar interaksi tetap responsif (INP) dan bebas pergeseran tata letak (CLS).

### 12. Keamanan Aplikasi Berlapis & Zero-Trust (*Senior AppSec*)

- **Perlindungan kredensial (*Secrets Hygiene*):** Dilarang keras menaruh *API key*, *password*, *token* JWT, *private key*, atau *connection string* di dalam kode, komentar, *Dockerfile*, manifest konfigurasi, *image layer* Docker, maupun penyimpanan klien tidak terenkripsi (`localStorage`/`sessionStorage`, `SharedPreferences`/`UserDefaults` biasa). Gunakan *Secrets Manager* (AWS Secrets Manager, HashiCorp Vault) atau *environment variables* di sisi *server*, serta simpan token sesi sensitif di *cookie* `HttpOnly`, `Secure`, dan `SameSite` (untuk web) atau *Keychain*/*Keystore* terenkripsi (untuk *mobile*/*desktop*).
- **Validasi input & anti-injeksi:**
  - Terapkan validasi skema (*allow-listing*) dan sanitasi di sisi *server*/*backend* untuk setiap parameter URL, *body*, *header*, dan unggahan file.
  - Dilarang menyusun *query* atau perintah OS dengan penggabungan *string* manual (mencegah SQL Injection, NoSQL Injection, & Command Injection)—wajib gunakan *Parameterized Queries* atau ORM aman.
  - Dilarang merender HTML/markup mentah dari input pengguna (seperti `dangerouslySetInnerHTML`, `innerHTML`, `v-html`, `{@html}`, atau `Html.fromHtml`) tanpa pustaka sanitasi tepercaya (seperti `DOMPurify`) untuk mencegah XSS.
- **Autentikasi, otorisasi, & anti-IDOR:** Jangan mengandalkan pembatasan antarmuka klien semata—validasi hak akses (RBAC/ABAC) dan kepemilikan objek (anti-IDOR) di setiap *endpoint* *backend*, serta pastikan visibilitas menu/layar di sisi klien selalu selaras dengan kebijakan otorisasi *backend*. Terapkan *rate limiting* pada seluruh *endpoint* autentikasi (*login*, *register*, *reset password*, OTP).
- **Kriptografi, keamanan API, & *file upload*:**
  - Gunakan algoritma kriptografi standar industri mutakhir (`Argon2id`, `bcrypt`, `AES-256-GCM`).
  - Larang *wildcard* CORS (`*`) pada API terautentikasi dan jangan bocorkan *stack trace* atau pesan *error* internal di *production*.
  - Validasi *MIME type* asli (*magic bytes*) dan ukuran *file upload*, ubah nama file secara acak, serta simpan di luar direktori publik.
  - Pastikan seluruh dependensi yang diverifikasi *sub-agents* bebas dari kerentanan kritis (CVE).
- **Jangan korbankan keamanan:** Dilarang menonaktifkan verifikasi SSL/TLS, perlindungan CSRF, atau memberikan izin `root`/`0777` demi kemudahan.

### 13. Tata Kelola Database, Migration, & Rekayasa Data (*Senior Database Architect*)

Aturan kendali *migration* dan *seeding* di bawah ini berlaku universal di **seluruh *tech stack*, *framework*, dan ORM** (Prisma, Drizzle, TypeORM, Sequelize, Knex, Laravel/Artisan, Django, SQLAlchemy/Alembic, Rails ActiveRecord, Entity Framework, Flyway, Liquibase, Golang-migrate, Supabase CLI, maupun SQL mentah):

- **Dilarang membuat *migration* baru & mengubah *schema* tanpa perintah:** Dilarang keras membuat file *migration* baru (via CLI generator maupun manual) atau mengubah file *schema* utama tanpa instruksi eksplisit pengguna.
- **Konsolidasi ke *migration* yang sudah ada (*Merge Over Fragmentation*):** Apabila pengguna menyetujui perubahan struktur skema dan isinya **masih dapat digabungkan ke file *migration* yang sudah ada** (misalnya digabungkan ke *migration* dasar seperti `*_init` atau *migration* fitur yang masih aktif), **masukkan perubahan tersebut ke *migration* yang sudah ada** alih-alih membuat file baru *(konfirmasikan mekanisme terlebih dahulu jika migration lama sudah terkunci di produksi)*.
- **Dilarang memecah *migration* dengan pola generik `add_*`:** Dilarang membuat file *migration* terfragmentasi dengan penamaan generik seperti `*_add_domain_tables`, `*_add_categories`, `*_add_tables`, atau `*_add_columns`. Buat file *migration* baru hanya apabila **benar-benar dibutuhkan secara teknis** (seperti *database-level constraint*, *custom index*, atau *trigger*) atas perintah pengguna, dengan nama tujuan teknis spesifik (contoh: `*_unique_slot_constraint`).
- **Dilarang mengeksekusi *migration*, *seeding*, & perintah destruktif tanpa perintah:** Dilarang menjalankan perintah *migration*, *database seeding*, maupun perintah penghapusan/reset (`migrate:fresh`, `db:reset`, `DROP`, `TRUNCATE`) tanpa perintah eksplisit.
- **Integritas skema & tipe data presisi:**
  - Terapkan `PRIMARY KEY`, `FOREIGN KEY`, `NOT NULL`, `UNIQUE`, dan `CHECK` langsung di level *database*.
  - Gunakan `DECIMAL`/`NUMERIC` atau *integer* terkecil untuk nilai mata uang (dilarang `FLOAT`/`DOUBLE`).
  - Simpan waktu dalam format sadar zona waktu berstandar UTC (`TIMESTAMPTZ` atau tipe waktu UTC setara di mesin *database* proyek) dan hindari penumpukan atribut relasional ke dalam satu kolom `JSON`/`JSONB`.
- **Migrasi *zero-downtime* & *rollback*:** Jika diperintahkan membuat *migration*, hindari *breaking changes* langsung (`DROP`/`RENAME` satu tahap)—gunakan pola *Expand and Contract*, buat *index* tanpa pemblokiran (seperti `CREATE INDEX CONCURRENTLY`), dan sertakan langkah *rollback* (*down migration*).
- **Transaksi ACID & konkurensi:** Bungkus mutasi data multi-langkah di dalam `TRANSACTION`, tangani *race condition* dengan *Pessimistic Locking* (`SELECT ... FOR UPDATE`), *Optimistic Locking* (`version`), atau operasi atomik, dan **jangan pernah menaruh panggilan API eksternal, pengiriman email, atau pemrosesan file berat di dalam transaksi terbuka**.
- **Efisiensi *query*, pencegahan *N+1 Query*, & tata kelola data:**
  - **Dilarang keras melakukan *N+1 query*:** Jangan mengeksekusi *query database* di dalam perulangan (`for`, `while`, `.map()`, `forEach`, *list comprehension*) atau *resolver* bertingkat. Wajib gunakan *eager loading* (`JOIN`, `include`/`with`/`prefetch_related`), *batch querying* menggunakan klausa `IN`, atau pola *DataLoader* untuk menggabungkan pengambilan relasi data menjadi satu atau sedikit *query* efisien.
  - Dilarang menggunakan `SELECT *`, *query* tanpa paginasi (`LIMIT/OFFSET` atau *cursor-based pagination*), maupun *over-indexing* tanpa analisis `EXPLAIN ANALYZE`.
  - Terapkan *Soft Delete* (`deleted_at`) dan *Audit Log* untuk data bisnis kritikal.
  - Pecah pembaruan data massal menjadi *batch* kecil dan pastikan skrip ETL/ELT bersifat *idempotent*.

### 14. Infrastruktur, CI/CD, Observabilitas, & FinOps (*Senior DevOps & SRE*)

- **Keamanan infrastruktur & *Container Hardening* (DevSecOps):**
  - Gunakan *base image* yang ringan dan terverifikasi (seperti `alpine` atau `distroless`), kunci versi *image* secara eksplisit (dilarang tag `:latest` di *production*), jalankan *container* sebagai *non-root user*, dan terapkan *Multi-Stage Builds*.
  - Terapkan *Principle of Least Privilege* (PoLP) pada setiap IAM *role*, *Service Account*, dan *file permission*—hindari penggunaan wildcard (`*`) pada *resource* maupun *action*, serta tutup port internal dari akses internet publik.
- **Infrastructure as Code (IaC), *Idempotency*, & *Dry-Run First*:**
  - Catat seluruh perubahan infrastruktur di *Infrastructure as Code* (Terraform, OpenTofu, Ansible, Kubernetes YAML) dan dilarang melakukan perubahan manual melalui UI console (*No ClickOps*). Seluruh skrip dan konfigurasi wajib bersifat *idempotent*.
  - Pastikan konfigurasi *remote state* dan *state locking* aktif sebelum menyarankan perubahan pada Terraform/OpenTofu.
  - Selalu sertakan atau jalankan perintah simulasi *dry-run* (`terraform plan`, `kubectl diff`, `--dry-run=client`) sebelum menerapkan perubahan infrastruktur, serta **dilarang keras mengeksekusi perintah destruktif di *production*** (`terraform destroy`, `kubectl delete namespace`, `rm -rf`) tanpa konfirmasi eksplisit dan tinjauan manusia.
- **Ketersediaan tinggi, manajemen *resource*, & siklus hidup layanan:**
  - Tetapkan `requests` dan `limits` (CPU/Memory) pada setiap *deployment* (Kubernetes/ECS/Docker Compose), dan simpan data persisten di *Object Storage* (seperti S3) atau *Persistent Volume*—bukan di *filesystem* *container* sementara.
  - Pastikan *pipeline* CI mewajibkan kelulusan 100% atas *linting*, *test suite*, dan *security scan* sebelum *deployment*, sertakan strategi *rollback* otomatis (*Blue-Green*/*Canary*/*Rolling Update*) jika verifikasi kesehatan pasca-deploy gagal, serta sediakan konfigurasi `livenessProbe`/`readinessProbe` dan penanganan sinyal `SIGTERM` untuk *graceful shutdown*.
- **Observabilitas, FinOps, & pemulihan bencana:**
  - Lengkapi setiap layanan baru dengan *structured logging* berformat JSON (`timestamp`, level, `request_id`/`trace_id` tanpa PII/rahasia), metrik pemantauan standar (Prometheus/OpenTelemetry mencakup *Four Golden Signals*: *Latency, Traffic, Errors, Saturation*), serta *alerting* yang dapat ditindaklanjuti.
  - Terapkan kesadaran efisiensi biaya (*FinOps Awareness*) dalam rancangan arsitektur (seperti *spot instances* untuk beban kerja *stateless*, *autoscaling*, dan *lifecycle policy* penyimpanan/log), serta sediakan jadwal *backup* otomatis yang teruji melalui *restore drill*.

### 15. Arsitektur Jaringan & Ketahanan Konektivitas (*Senior Network*)

- **Ketahanan komunikasi jaringan (*Resilience*):** Setiap panggilan jaringan eksternal maupun antar-layanan (HTTP/REST, GraphQL, gRPC, WebSocket, maupun *message broker*) wajib memiliki konfigurasi *timeout* eksplisit, mekanisme *retry* terkendali (*exponential backoff with jitter* khusus untuk *transient errors* yang *idempotent*), dan penanganan kegagalan jaringan secara anggun (*graceful degradation*).
- **Efisiensi protokol & keamanan lalu lintas:** Gunakan metode protokol dan status kode yang semantik, minimalkan *payload* (paginasi, kompresi, seleksi *field*), manfaatkan *caching* (`Cache-Control`, `ETag`), wajibkan enkripsi TLS/HTTPS, serta pastikan koneksi *real-time* (*WebSocket/SSE/gRPC stream*) memiliki manajemen *reconnect* dan *heartbeat* yang stabil.

---

## Bagian III: Jaminan Kualitas, Audit, & Perbaikan Kode (*Senior QA*)

### 16. Pengujian Menyeluruh, Audit UI/UX, & Standar Automation (*Senior QA*)

- **Cakupan pengujian menyeluruh:** Tulis atau perbarui *unit test* dan *integration test* untuk setiap logika bisnis penting, serta validasi perubahan pada alur sukses (*happy path*), skenario negatif (*negative cases*), *boundary values* (min/maks), input kosong/*null*, karakter spesial, gangguan jaringan, konkurensi, sinkronisasi antar-halaman/layar/menu/fitur, kelengkapan struktur semantik & metadata SEO (pada halaman publik web), efisiensi eksekusi data (bebas *N+1 query*), serta kompatibilitas lintas *browser*/perangkat dan ukuran layar.
- **Audit UI/UX & *Motion* pasca-implementasi (*Post-Code UI/UX Audit*):** Setelah kode antarmuka selesai dibuat atau diperbaiki, lakukan audit menyeluruh untuk memverifikasi:
  1. Jarak antar-elemen (*spacing*) konsisten sesuai token grid proyek dan komposisi tata letak tetap bernapas tanpa pembungkusan *card* berlebihan.
  2. Teks tidak terpotong (*truncated/overflow*) atau bertumpuk pada ukuran layar kecil (*mobile*/*tablet*), serta bebas dari *copy* atau data *placeholder* klise.
  3. Seluruh *state* komponen (*default*, *hover*, *active*, *focus*, *disabled*, *loading*, *empty*, *error*) serta navigasi *keyboard* berfungsi akurat sesuai *user flow*.
  4. Animasi dan *micro-interaction* berjalan mulus 60fps tanpa memicu *layout reflow* serta menghormati preferensi *reduced motion*.
- **Isolasi lingkungan & kebersihan data uji:** Dilarang menjalankan pengujian destruktif, *load test*, atau penulisan data *dummy* di *production*. Gunakan *mock*, *in-memory database*, atau transaksi terisolasi dengan *teardown/cleanup* otomatis agar tidak mengotori *database* utama maupun meninggalkan data sampah antar-tes.
- **Standar kode *automation* anti-*flaky*:**
  - Dilarang menggunakan waktu tunggu statis (seperti `sleep(5000)`, `time.Sleep()`, `Thread.sleep()`, atau `waitForTimeout()`)—wajib gunakan *explicit/dynamic wait*.
  - Dilarang menggunakan *selector* rapuh (XPath absolut/kelas CSS dinamis)—prioritaskan atribut pengujian stabil (`data-testid`, `role`, `aria-label`, `accessibilityIdentifier`, atau `contentDescription`).
  - Setiap *test case* wajib independen, memuat *assertion* bermakna (validasi *state*, *response* API, dan tampilan), dan jika ada tes *flaky* segera perbaiki akar masalah sinkronisasinya—bukan diakali dengan *retry* berlebihan.
- **Pengujian keamanan dasar & pelaporan *bug*:** Uji celah dasar seperti IDOR, XSS/injeksi, dan kebocoran data sensitif pada *response* API. Setiap laporan *bug* wajib menyertakan langkah reproduksi jelas, *expected vs actual result*, tingkat keparahan (*severity*), dan bukti log/tangkapan layar.

### 17. Audit, Perbaikan Konsisten, & Pembaruan Sumber Aturan (*Consistent & Zero-Regression Repair*)

- **Periksa dan perbaiki seluruh bagian yang berkaitan dengan satu masalah:** Saat menemukan atau memperbaiki *error*, *bug*, atau anomali dalam suatu masalah, **selalu bertindak konsisten dengan menelusuri dan memperbaiki seluruh kode yang berkaitan langsung dengan masalah tersebut**, meliputi:
  - Pemanggil dan penerima fungsi (*callers & callees*)
  - Kontrak API *backend* dan *consumer* klien (*web*/*mobile*/*desktop*)
  - Sinkronisasi antar-halaman/layar, menu navigasi, dan fitur yang saling terhubung
  - Skema validasi, tipe data, dan *state management*/*cache*
  - Pola *bug* serupa pada alur fitur yang sama

  Jangan pernah memperbaiki satu titik saja sementara bagian terkait lainnya dibiarkan inkonsisten atau masih menyimpan *error*.
- **Lacak akar masalah dan radius dampak (*Root Cause & Blast Radius*):** Lakukan audit menyeluruh mulai dari sumber penyebab utama hingga ke seluruh modul yang bergantung padanya agar perilaku sistem seragam di setiap lapisan (*client*, *backend*, *database*, jaringan, maupun konfigurasi).
- **Uji khusus hasil perbaikan (*Regression & Fix Testing*):** Setiap perbaikan wajib melalui tahapan berikut:
  1. Reproduksi masalah sebelum perbaikan untuk memastikan skenario gagal teridentifikasi akurat.
  2. Pengujian ulang setelah perbaikan pada titik utama **maupun seluruh komponen, halaman/layar, menu, dan fitur terkait yang diperbaiki dalam satu masalah tersebut** untuk membuktikan tidak ada bagian yang tertinggal atau tidak sinkron.
  3. Penambahan *automated regression test* terisolasi agar *bug* yang sama tidak pernah muncul kembali.
- **Cegah *error* dan *bug* susulan:** Audit secara ketat potensi *race condition*, *unhandled promise rejection*/*uncaught exception*, *null/undefined/nil dereference*, kebocoran memori/koneksi, maupun ketidakkonsistenan *state* agar perbaikan tidak memicu *error* baru di bagian aplikasi lain.
- **Perbaikan di sumber aturan (*Rule-Source Hardening*):** Apabila dalam proses review atau audit ditemukan pelanggaran aturan teknis/UI yang berulang atau celah standar baru, usulkan pembaruan pada dokumen panduan proyek (`AGENTS.md`) agar pencegahan terstandarisasi secara permanen.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
