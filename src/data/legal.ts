import type { LegalDoc } from "@/lib/legal";

const DIPERBARUI = "1 Desember 2026";

export const TERMS: LegalDoc = {
  slug: "syarat-ketentuan",
  judul: "Syarat & Ketentuan",
  ringkas:
    "Aturan pemesanan, pembayaran, perubahan jadwal, hak cipta foto, dan penggunaan fasilitas studio Lenscraft Photography.",
  diperbarui: DIPERBARUI,
  sections: [
    {
      id: "definisi",
      judul: "1. Definisi",
      paragraf: [
        "“Studio” berarti Lenscraft Photography, penyedia jasa fotografi yang berlokasi di Jakarta Selatan.",
        "“Klien” berarti setiap orang atau badan yang memesan sesi melalui situs, WhatsApp, atau langsung di studio.",
        "“Sesi” berarti kegiatan pemotretan yang telah dijadwalkan, termasuk waktu persiapan dan pengambilan gambar.",
        "“DP” berarti uang muka yang dibayarkan Klien untuk mengunci tanggal dan slot fotografer.",
        "“Hasil” berarti foto yang telah melalui proses seleksi dan penyuntingan sesuai paket yang dipilih.",
      ],
    },
    {
      id: "pemesanan",
      judul: "2. Pemesanan, DP, dan Pembayaran",
      paragraf: [
        "Pemesanan dianggap sah setelah Klien menerima kode booking dan membayar DP sebesar [30]% dari harga paket.",
        "DP wajib dibayarkan dalam [2×24] jam setelah pemesanan. Tanpa DP, slot tanggal dilepas kembali dan dapat dipesan pihak lain.",
        "Pelunasan dilakukan paling lambat [H-1] sebelum sesi berlangsung, melalui transfer bank, e-wallet, QRIS, atau tunai di studio.",
        "Add-on yang ditambahkan setelah invoice diterbitkan akan dibuatkan invoice tambahan dan wajib dilunasi sebelum sesi dimulai.",
        "Harga yang tercantum di situs berlaku sampai diterbitkannya invoice dan tidak berubah setelah DP dibayar.",
      ],
      poin: [
        "Bukti pembayaran dikirim ke email atau WhatsApp admin dengan menyertakan kode booking.",
        "Invoice resmi diterbitkan untuk setiap pembayaran, termasuk DP.",
      ],
    },
    {
      id: "reschedule",
      judul: "3. Reschedule dan Pembatalan",
      paragraf: [
        "Klien dapat mengajukan perubahan jadwal (reschedule) paling lambat [H-3] sebelum sesi, tanpa biaya, sebanyak [1] kali.",
        "Perubahan jadwal kedua dan seterusnya dikenai biaya administrasi sebesar [Rp 250.000].",
        "Pengajuan perubahan jadwal kurang dari [H-3] diperlakukan sebagai pembatalan oleh Klien.",
        "Pembatalan oleh Klien menyebabkan DP hangus dan tidak dapat dikembalikan, karena slot dan fotografer telah dikunci.",
        "Studio dapat mengubah jadwal karena kondisi di luar kendali; dalam hal ini Klien berhak memilih jadwal pengganti atau menerima pengembalian DP penuh.",
      ],
    },
    {
      id: "hak-cipta",
      judul: "4. Hak Cipta Foto",
      paragraf: [
        "Hak cipta atas seluruh foto tetap melekat pada Studio sebagai pencipta, sesuai Undang-Undang Hak Cipta yang berlaku.",
        "Klien memperoleh lisensi penggunaan pribadi yang tidak terbatas waktu untuk mencetak, membagikan di media sosial, dan menampilkan Hasil, dengan menyebut Studio bila memungkinkan.",
        "Penggunaan komersial oleh Klien (iklan, kemasan, katalog, atau penjualan) memerlukan lisensi terpisah, kecuali paket yang dipilih sudah mencakupnya secara tertulis.",
        "Klien tidak diperkenankan menjual, melisensikan ulang, atau mengklaim sebagai pemilik karya kepada pihak ketiga.",
        "File mentah (RAW) bukan bagian dari Hasil, kecuali dibeli sebagai add-on.",
      ],
    },
    {
      id: "publikasi",
      judul: "5. Izin Publikasi Portofolio",
      paragraf: [
        "Studio hanya menampilkan foto Klien di portofolio, media sosial, atau materi promosi setelah memperoleh persetujuan tertulis dari Klien.",
        "Persetujuan diminta secara terpisah dari pemesanan dan dapat ditolak tanpa memengaruhi layanan atau harga.",
        "Persetujuan dapat dicabut kapan saja melalui email; Studio akan menarik foto dari kanal yang dikendalikan Studio dalam [14] hari kerja.",
        "Untuk foto anak di bawah umur, persetujuan diberikan oleh orang tua atau wali.",
      ],
    },
    {
      id: "fasilitas",
      judul: "6. Penggunaan Properti dan Fasilitas Studio",
      paragraf: [
        "Properti studio boleh dipakai tanpa biaya tambahan sesuai daftar di halaman Fasilitas, dan wajib dikembalikan ke tempat semula setelah sesi.",
        "Kerusakan properti akibat kelalaian dikenai biaya perbaikan atau penggantian sesuai nilai pasar properti tersebut.",
        "Makanan dilarang di dalam ruang foto. Minuman hanya diperbolehkan dalam wadah bertutup di area tunggu.",
        "Jumlah orang di dalam ruang foto tidak boleh melebihi kapasitas paket yang dipilih, kecuali dengan persetujuan admin sebelumnya.",
        "Studio tidak bertanggung jawab atas kehilangan barang pribadi Klien dan tamu selama sesi.",
      ],
    },
    {
      id: "keterlambatan",
      judul: "7. Keterlambatan dan Durasi Sesi",
      paragraf: [
        "Toleransi keterlambatan adalah [15] menit dari waktu yang dijadwalkan.",
        "Setelah toleransi terlampaui, durasi sesi dipotong sesuai waktu yang terlewat; biaya paket tidak berkurang.",
        "Keterlambatan lebih dari [30] menit dianggap pembatalan oleh Klien dan DP hangus.",
        "Perpanjangan durasi sesi dapat dilakukan bila jadwal berikutnya kosong, dengan biaya add-on yang berlaku.",
      ],
    },
    {
      id: "penyerahan",
      judul: "8. Penyimpanan dan Penyerahan File",
      paragraf: [
        "Hasil diserahkan melalui galeri online privat yang dapat diunduh Klien.",
        "File mentah dan hasil disimpan selama [90] hari setelah penyerahan. Setelah itu Studio tidak menjamin file masih tersedia.",
        "Estimasi waktu edit: sesi studio [5] hari kerja, sesi setengah hari [7] hari kerja, liputan wedding [14] hari kerja.",
        "Kerusakan atau kehilangan file akibat force majeure dibatasi pada pengembalian biaya sebesar nilai paket yang dibayarkan.",
      ],
    },
    {
      id: "force-majeure",
      judul: "9. Force Majeure",
      paragraf: [
        "Force majeure mencakup bencana alam, kerusuhan, wabah, kebijakan pemerintah, pemadaman listrik berkepanjangan, dan kejadian lain di luar kendali wajar Studio.",
        "Dalam keadaan force majeure, Studio menghubungi Klien untuk menjadwalkan ulang tanpa biaya tambahan.",
        "Bila penjadwalan ulang tidak memungkinkan dalam [60] hari, Klien berhak menerima pengembalian penuh atas pembayaran yang telah dilakukan.",
      ],
    },
    {
      id: "sengketa",
      judul: "10. Sengketa dan Hukum yang Berlaku",
      paragraf: [
        "Syarat dan Ketentuan ini tunduk pada hukum Republik Indonesia.",
        "Setiap sengketa diselesaikan terlebih dahulu secara musyawarah dalam jangka waktu [30] hari sejak keberatan tertulis diterima Studio.",
        "Bila musyawarah tidak mencapai kesepakatan, sengketa diselesaikan melalui pengadilan yang berwenang di [Jakarta Selatan].",
      ],
    },
    {
      id: "kontak",
      judul: "11. Kontak",
      paragraf: [
        "Pertanyaan mengenai Syarat dan Ketentuan ini dapat dikirim ke email hello@lenscraft.example atau WhatsApp +62 812 3456 7890.",
        "Perubahan atas dokumen ini berlaku sejak tanggal pembaruan yang tercantum di bagian atas halaman.",
      ],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  slug: "kebijakan-privasi",
  judul: "Kebijakan Privasi",
  ringkas:
    "Data apa yang kami kumpulkan, untuk apa dipakai, berapa lama disimpan, dan cara meminta penghapusan.",
  diperbarui: DIPERBARUI,
  sections: [
    {
      id: "definisi",
      judul: "1. Definisi dan Ruang Lingkup",
      paragraf: [
        "Kebijakan ini berlaku untuk data pribadi yang dikumpulkan melalui situs, formulir pemesanan, formulir kontak, WhatsApp, dan kunjungan langsung ke studio.",
        "“Data pribadi” berarti informasi yang dapat mengidentifikasi seseorang, baik sendiri maupun dikombinasikan dengan informasi lain.",
        "Dengan menggunakan layanan kami, kamu menyetujui praktik yang dijelaskan pada halaman ini.",
      ],
    },
    {
      id: "pemesanan",
      judul: "2. Data yang Kami Kumpulkan",
      paragraf: [
        "Data identitas dan kontak: nama, nomor WhatsApp, email, dan (bila diperlukan) alamat.",
        "Data sesi: tanggal, paket, ruang, jumlah orang, tema, dan catatan yang kamu berikan.",
        "Data pembayaran: metode, nominal, dan bukti transfer. Kami tidak menyimpan nomor kartu atau kredensial rekening.",
        "Data teknis: alamat IP, jenis peramban, dan halaman yang dikunjungi, untuk keamanan dan analitik agregat.",
        "Foto sesi, yang merupakan data pribadi dan dapat menampilkan wajah.",
      ],
    },
    {
      id: "reschedule",
      judul: "3. Dasar dan Tujuan Pemrosesan",
      paragraf: [
        "Menjalankan kontrak: memproses pemesanan, menjadwalkan sesi, mengirim invoice, dan menyerahkan hasil.",
        "Kepentingan sah: mencegah spam dan penyalahgunaan formulir, serta menjaga keamanan sistem.",
        "Persetujuan: mengirim buletin atau menampilkan foto di portofolio. Persetujuan ini dapat dicabut kapan saja.",
        "Kewajiban hukum: menyimpan catatan transaksi sesuai ketentuan perpajakan yang berlaku.",
      ],
    },
    {
      id: "hak-cipta",
      judul: "4. Pembagian Data dengan Pihak Ketiga",
      paragraf: [
        "Layanan email transaksional, untuk mengirim konfirmasi, invoice, dan pengingat.",
        "Penyedia pembayaran, untuk memproses DP dan pelunasan.",
        "Penyedia penyimpanan objek dan CDN, untuk menyimpan serta menyajikan file foto.",
        "Penyedia analitik, dengan data agregat dan tanpa identitas langsung bila memungkinkan.",
        "Kami tidak menjual data pribadi kepada pihak mana pun.",
      ],
    },
    {
      id: "publikasi",
      judul: "5. Foto dan Izin Publikasi",
      paragraf: [
        "Foto hanya ditampilkan di portofolio setelah persetujuan tertulis dari klien.",
        "Foto yang tidak disetujui untuk publikasi tetap disimpan sebagai arsip dan tidak dipakai di materi promosi.",
        "Metadata lokasi (GPS) dihapus dari semua foto yang dipublikasikan.",
        "Persetujuan publikasi dapat dicabut kapan saja; Studio menarik foto dari kanal yang dikendalikan Studio dalam [14] hari kerja.",
      ],
    },
    {
      id: "fasilitas",
      judul: "6. Penyimpanan dan Masa Retensi",
      paragraf: [
        "Data pemesanan dan kontak disimpan selama [3] tahun sejak transaksi terakhir, untuk keperluan layanan purna jual dan kewajiban pembukuan.",
        "File foto disimpan selama [90] hari setelah penyerahan, lalu dihapus dari penyimpanan aktif.",
        "Data analitik agregat disimpan maksimal [14] bulan.",
        "Setelah masa retensi berakhir, data dihapus atau dianonimkan sehingga tidak dapat dikaitkan dengan individu.",
      ],
    },
    {
      id: "keterlambatan",
      judul: "7. Hak Kamu",
      paragraf: [
        "Meminta salinan data pribadi yang kami simpan tentang kamu.",
        "Meminta perbaikan data yang tidak akurat.",
        "Meminta penghapusan data, sepanjang tidak bertentangan dengan kewajiban hukum penyimpanan catatan transaksi.",
        "Menarik persetujuan publikasi foto atau berhenti berlangganan buletin.",
        "Mengajukan keberatan atas pemrosesan tertentu.",
      ],
      poin: [
        "Permintaan dikirim ke hello@lenscraft.example dengan subjek “Permintaan Data Pribadi”.",
        "Kami menanggapi dalam [14] hari kerja dan dapat meminta verifikasi identitas sebelum memproses.",
      ],
    },
    {
      id: "penyerahan",
      judul: "8. Keamanan Data",
      paragraf: [
        "Akses ke sistem internal dibatasi pada staf yang memerlukannya, dengan autentikasi dan pencatatan aktivitas.",
        "Kata sandi disimpan dalam bentuk hash, bukan teks asli.",
        "Komunikasi dengan situs menggunakan HTTPS.",
        "Meski demikian, tidak ada sistem yang sepenuhnya bebas risiko; laporkan dugaan insiden ke hello@lenscraft.example.",
      ],
    },
    {
      id: "force-majeure",
      judul: "9. Anak di Bawah Umur",
      paragraf: [
        "Untuk klien di bawah 18 tahun, data pribadi dikumpulkan melalui dan dengan persetujuan orang tua atau wali.",
        "Foto anak hanya dipublikasikan dengan persetujuan orang tua atau wali.",
        "Permintaan penghapusan data anak dapat diajukan oleh orang tua atau wali kapan saja.",
      ],
    },
    {
      id: "sengketa",
      judul: "10. Perubahan Kebijakan",
      paragraf: [
        "Kebijakan ini dapat diperbarui untuk menyesuaikan perubahan layanan atau ketentuan hukum.",
        "Tanggal pembaruan tercantum di bagian atas halaman.",
        "Perubahan material diinformasikan melalui email kepada klien yang memiliki pemesanan aktif.",
      ],
    },
    {
      id: "kontak",
      judul: "11. Kontak",
      paragraf: [
        "Pertanyaan atau permintaan terkait data pribadi dapat dikirim ke hello@lenscraft.example atau WhatsApp +62 812 3456 7890.",
        "Kami berupaya menanggapi setiap permintaan dalam [14] hari kerja.",
      ],
    },
  ],
};
