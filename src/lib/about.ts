/** Brand copy for /tentang-kami. This is studio configuration, not database
 *  content: there is no team, timeline, or achievement table to read from. */
export const ABOUT = {
  visi:
    "Menjadi studio foto paling nyaman dipakai di Jakarta — tempat orang biasa merasa fotonya layak dipajang.",
  misi: [
    "Memberi arahan pose yang jelas, bukan sekadar menyuruh tersenyum.",
    "Menjaga hasil konsisten: warna, komposisi, dan retouch yang tidak berlebihan.",
    "Menyerahkan file tepat waktu sesuai janji di halaman layanan.",
    "Merawat ruang dan properti supaya setiap sesi terasa baru.",
  ],
  /** Page furniture that has no dashboard table: photos, milestones, the crew,
   *  clients, and the operational facts quoted from packages/FAQ/legal. */
  page: {
    hero: {
      // Foto: Neon Wang / Unsplash (Unsplash License).
      src: "/images/hero-about-studio.webp",
      alt: "Ruang studio Lenscraft dengan lampu besar, cermin, dan kursi direktur",
    },
    stats: [
      { value: "2016", label: "Studio dibuka" },
      { value: "400+", label: "Sesi foto selesai" },
      { value: "5", label: "Kategori layanan" },
      { value: "3", label: "Ruang studio" },
    ],
    timeline: [
      {
        year: "2016",
        title: "Satu ruang, satu kamera",
        text: "Studio dibuka di Senopati dengan satu ruang foto. Sesi pertama datang dari wedding dan foto keluarga.",
      },
      {
        year: "2018",
        title: "Ruang kedua",
        text: "Menambah ruang khusus wisuda dan keluarga, lengkap dengan latar dan properti yang bisa dipilih.",
      },
      {
        year: "2021",
        title: "Galeri privat",
        text: "Semua sesi mulai dikirim lewat galeri online privat, bukan tautan folder yang berpindah-pindah.",
      },
      {
        year: "2024",
        title: "Ruang ketiga & booth",
        text: "Area self-booth dan spot lampu warna dibuka untuk sesi yang lebih santai.",
      },
      {
        year: "2026",
        title: "400+ sesi",
        text: "Melewati 400 sesi tanpa memindahkan studio: alamat, tim, dan standar edit tetap sama.",
      },
    ],
    team: [
      {
        initials: "RP",
        name: "Raka Pradana",
        role: "Founder & fotografer utama",
        experience: "10 tahun",
        bio: "Memegang arahan pose dan rundown wedding. Sejak 2016 menangani sesi wedding dan keluarga.",
      },
      {
        initials: "NP",
        name: "Nadia Prameswari",
        role: "Fotografer & editor warna",
        experience: "6 tahun",
        bio: "Menjaga warna dan komposisi tetap satu nada antarframe, terutama untuk wisuda dan product.",
      },
      {
        initials: "BS",
        name: "Bimo Saputra",
        role: "Studio & pencahayaan",
        experience: "5 tahun",
        bio: "Menyiapkan ruang, properti, dan lampu sebelum sesi, lalu mendampingi pergantian outfit.",
      },
    ],
    gallery: [
      {
        src: "/images/portofolio/studio/booth-bunga.webp",
        alt: "Dua orang berpose di depan booth bunga studio",
        label: "Booth bunga",
      },
      {
        src: "/images/portofolio/studio/booth-tinsel.webp",
        alt: "Dua orang berpose di depan latar tinsel",
        label: "Booth tinsel",
      },
      {
        src: "/images/portofolio/studio/ring-light-ungu.webp",
        alt: "Sesi self-photo dengan ring light di latar ungu",
        label: "Ring light",
      },
      {
        src: "/images/portofolio/studio/selfie-neon.webp",
        alt: "Selfie di spot foto neon studio",
        label: "Spot neon",
      },
    ],
    workflow: [
      {
        title: "Konsultasi",
        text: "Ceritakan kebutuhan dan lihat paket. Konsultasi tidak berbayar, termasuk untuk cek ruang.",
      },
      {
        title: "Kunci tanggal",
        text: "Pilih slot, terima kode booking dan invoice, lalu bayar DP. Tanggal terkunci setelah DP masuk.",
      },
      {
        title: "Sesi",
        text: "Datang 10 menit lebih awal. Arahan pose, ganti outfit 10–15 menit, dan properti studio gratis dipakai.",
      },
      {
        title: "Edit & serah terima",
        text: "Edit warna dan retouch sesuai paket. Galeri privat dikirim 5–14 hari kerja, file disimpan 90 hari.",
      },
    ],
    facts: [
      { value: "30 menit – 12 jam", label: "Durasi sesi" },
      { value: "10 – 700", label: "File edit per paket" },
      { value: "1 – 15 orang", label: "Kapasitas sesi" },
      { value: "5 – 14 hari kerja", label: "Estimasi edit" },
      { value: "Galeri privat", label: "Semua paket" },
      { value: "90 hari", label: "File disimpan" },
    ],
    clients: [
      { name: "Aksara Coffee", sector: "Kedai kopi" },
      { name: "Nara Floral", sector: "Florist" },
      { name: "Loka Keramik", sector: "Keramik" },
      { name: "Sekar Bridal", sector: "Wedding" },
      { name: "Klinik Sehati", sector: "Kesehatan" },
      { name: "Cendekia Press", sector: "Penerbitan" },
    ],
  },
  nilai: [
    {
      icon: "authentic",
      nama: "Autentik",
      teks: "Kami lebih suka tawa yang tidak direncanakan daripada pose katalog.",
    },
    {
      icon: "personal",
      nama: "Personal",
      teks: "Setiap sesi punya rundown dan arahan yang disesuaikan, bukan template.",
    },
    {
      icon: "detail",
      nama: "Detail",
      teks: "Cek ulang setiap frame: tangan, rambut, bayangan, dan garis latar.",
    },
    {
      icon: "professional",
      nama: "Profesional",
      teks: "Jadwal dipegang, biaya transparan, revisi sesuai kesepakatan.",
    },
    {
      icon: "warm",
      nama: "Hangat",
      teks: "Ruangan yang tenang dan tim yang tidak membuatmu canggung.",
    },
    {
      icon: "consistent",
      nama: "Konsisten",
      teks: "Satu grading untuk semua foto dalam satu galeri.",
    },
  ],
} as const;
