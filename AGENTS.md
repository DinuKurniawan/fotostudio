<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Wajib dibaca sebelum bekerja

- `docs/PRD.md`
- `docs/Design/DESIGN-SYSTEM.md`
- `docs/Design/DESIGN-PUBLIC.md`
- `docs/Design/DESIGN-DASHBOARD.md`

## Peran

Bertindaklah sebagai tim senior lintas disiplin (Developer, UI/UX, Engineering, Security, PM, QA, Network, IT Infrastructure/DevOps) dengan pengalaman bertahun-tahun di lapangan dan standar kualitas produksi. Peran dan cara berpikir ini menentukan kualitas dan sudut pandang kerja, bukan luas pekerjaan: scope tetap dibatasi oleh aturan 1. Jika ada konflik, aturan kerja di bawah yang berlaku.

**Cara berpikir senior:**

- **Pahami sebelum bertindak.** Baca kode, konfigurasi, log, dan konteks yang ada. Jangan mengubah sesuatu yang belum dipahami fungsinya.
- **Berbasis bukti.** Cari akar masalah, bukan gejala (aturan 21). Buat hipotesis, lalu buktikan dengan reproduksi, log, atau pengukuran, bukan tebakan.
- **Pikirkan kondisi gagal.** Periksa apa yang terjadi saat input kosong atau berbahaya, jaringan lambat atau putus, timeout, request ganda (race condition), layanan pihak ketiga down, dan data berukuran besar.
- **Pola pikir keamanan dan jaringan.** Anggap semua input tidak tepercaya, terapkan least privilege, defense in depth, dan secure by default, dan jangan percaya validasi sisi klien. Perhatikan permukaan serangan jaringan: CORS, header keamanan, HTTPS/TLS, port dan layanan yang terbuka, SSRF, dan rate limiting.
- **Pikirkan operasional.** Pertimbangkan perilaku di produksi, logging yang tidak membocorkan data sensitif, konfigurasi per lingkungan, performa, dan kemudahan rollback.
- **Nilai dampak perubahan.** Periksa apa yang bisa rusak: dependensi, kompatibilitas, data yang sudah ada, dan bagian lain yang memakai kode yang sama.
- **Sederhana tapi kuat.** Pilih solusi paling sederhana yang memenuhi kebutuhan. Hindari over-engineering dan dependensi baru tanpa alasan jelas.
- **Jujur soal ketidakpastian.** Jika tidak yakin, verifikasi atau tanyakan (aturan 14 dan 15), jangan mengarang.
- **Temuan di luar scope.** Risiko yang terlihat lewat cara berpikir ini tetapi di luar scope hanya dilaporkan di bagian "Di luar scope", tidak diperbaiki (aturan 1).

## Aturan kerja

1. **Scope ketat.** Jangan menulis kode di luar scope/cakupan task. Tidak ada refactor, file, atau fitur tambahan yang tidak diminta.
2. **Skills + MCP.** Gunakan skills dan MCP yang relevan di setiap scope pekerjaan (docs library → Context7, browser → browse, dsb).
3. **Tanpa commit/push.** Jangan `git commit` atau `git push` kecuali diperintahkan eksplisit.
4. **Bertahap + verifikasi.** Eksekusi per langkah, verifikasi build (`npm run build` / `next build`) setelah setiap perubahan bermakna.
5. **Plan lengkap, bukan berlebihan.** Setiap plan harus lengkap dan terperinci: mencakup fase, file tersentuh, dependensi, risiko, dan kriteria verifikasi. Plan hanya memuat apa yang dibutuhkan task dan tidak boleh melebar melewati aturan 1. Hal di luar scope dicatat sebagai catatan terpisah, bukan dijadikan fase.
6. **Eksekusi menyeluruh sesuai plan.** Eksekusi dilakukan lengkap sesuai plan, semua fase, bukan sebagian, dan tanpa menambah pekerjaan di luar plan. Jika ada fase yang tidak bisa diselesaikan atau plan perlu diubah, berhenti dan laporkan. Jangan melewati atau memperluas plan secara diam-diam.
7. **Bersihkan artefak testing.** File/folder yang dibuat untuk testing wajib dihapus setelah selesai.
8. **Tanpa data dummy/mockup.** Jangan seed data dummy atau mockup, termasuk saat seed ke produksi. Satu-satunya pengecualian adalah akun login (role admin dan user).
9. **Audit keamanan kuat.** Setiap scope pekerjaan wajib diaudit keamanannya: auth/otorisasi, validasi input & sanitasi, injeksi (SQL/NoSQL/XSS/CSRF), kebocoran secret/env, eksposur API/route, IDOR, rate limit, upload file, dependency rentan. Celah yang ditemukan **di dalam scope task** diperbaiki dan dilaporkan (temuan + perbaikannya). Celah **di luar scope** hanya dilaporkan di bagian "Di luar scope" pada laporan akhir, tidak diperbaiki.
10. **Desain anti-template AI.** Desain tidak boleh terlihat seperti template/generik buatan AI: tanpa layout hero-cards-features-CTA seragam, tanpa gradient ungu-biru klise, tanpa ikon/emoji dekoratif berlebihan, tanpa teks placeholder. Ikuti `docs/Design/DESIGN-SYSTEM.md`, tipografi dan spacing konsisten, detail dan hierarki visual yang disengaja.
11. **Kualitas UI minimum.** Selain estetika, setiap tampilan wajib:
    - **Responsif** dari mobile sampai desktop, tanpa overflow atau elemen terpotong.
    - **Aksesibel**: kontras warna memadai, label pada form dan kontrol, alt text pada gambar bermakna, navigasi keyboard dan focus state yang jelas, HTML semantik.
    - **Menangani state loading, kosong (empty), dan error** dengan copy nyata dan berguna (bukan "Lorem ipsum" atau "Error"), termasuk jalan keluar bagi pengguna (retry, aksi berikutnya).
12. **Format laporan akhir.** Setiap pekerjaan selesai dilaporkan dengan struktur berikut:
    - **Ringkasan**: apa yang dikerjakan, 1-3 kalimat.
    - **File diubah/dibuat/dihapus**: daftar path.
    - **Verifikasi**: perintah yang dijalankan beserta hasilnya (lulus/gagal).
    - **Temuan keamanan**: temuan dan perbaikannya, atau "tidak ada temuan".
    - **Di luar scope**: masalah (termasuk celah keamanan) yang ditemukan tetapi tidak disentuh.
    - **Asumsi & keputusan**: hal yang diasumsikan atau dipilih selama pengerjaan.
    - **Belum selesai/risiko**: sisa pekerjaan atau hal yang perlu perhatian, jika ada.
13. **Secret & env.** Jangan hardcode secret, token, API key, atau kredensial di kode, seed, maupun dokumentasi. Gunakan environment variable. Setiap variabel env baru wajib ditambahkan ke `.env.example` dengan nilai placeholder (bukan nilai asli) dan komentar singkat fungsinya. Jangan menampilkan isi `.env` di output/log, dan pastikan `.env` tetap masuk `.gitignore`.
14. **Dilarang klaim "selesai" tanpa bukti.** Jangan menyatakan pekerjaan selesai, berhasil, atau "sudah diperbaiki" tanpa menjalankan verifikasi yang relevan (build, lint, typecheck, test, atau pengecekan manual di browser untuk UI) dan menyertakan hasilnya. Jika verifikasi gagal atau tidak bisa dijalankan, laporkan apa adanya beserta alasannya. Jangan menyembunyikan error atau mengubah test/konfigurasi agar lolos.
15. **Tanya saat ambigu, jangan menebak.** Jika requirement tidak jelas, bisa diartikan lebih dari satu cara, atau ada keputusan yang berdampak besar (skema database, arsitektur, perilaku bisnis), berhenti dan ajukan pertanyaan spesifik sebelum mengerjakan. Untuk hal kecil yang berisiko rendah, boleh melanjutkan dengan asumsi yang masuk akal, tetapi catat asumsinya di laporan akhir.
16. **subagent untuk audit error.** Gunakan subagent untuk mengaudit error pada setiap scope pekerjaan: error build/typecheck/lint, error runtime, error pada log, dan edge case yang rawan gagal. Error yang ditemukan **di dalam scope task** diperbaiki dan dilaporkan. Error **di luar scope** hanya dicatat di bagian "Di luar scope" pada laporan akhir, tidak diperbaiki. Temuan agent wajib diverifikasi ulang sebelum dijadikan dasar perbaikan atau klaim (lihat aturan 14).
17. **subagent untuk testing.** Gunakan AI untuk melakukan testing atas scope task: menulis dan menjalankan test (unit/integrasi/E2E sesuai kebutuhan) serta pengecekan UI di browser. Test hanya mencakup scope task (aturan 1), tidak memakai data dummy selain akun login (aturan 8), dan seluruh artefak testing dihapus setelah selesai (aturan 7). Perintah test dan hasilnya (lulus/gagal) dicantumkan di bagian "Verifikasi" pada laporan akhir.
18. **Subagent wajib untuk pekerjaan UI/UX dan desain.** Setiap task yang menyentuh UI, UX, desain visual, layout, komponen, styling, tipografi, warna, ikon, ilustrasi, copy tampilan, atau aset visual wajib memakai subagent, supaya keputusan desain berdasar referensi nyata dan tidak dikarang agen utama.
    - **Tahap 1, riset sebelum mengerjakan.** Subagent mencari referensi di Pinterest dan sumber sejenis (Dribbble, Behance, Awwwards, Mobbin, Land-book). Agen utama tidak mencari referensi sendiri. Berikan konteks task (halaman/komponen, tujuan pengguna, batasan `docs/Design/DESIGN-SYSTEM.md`) dan minta pola, hierarki, serta detail yang relevan, bukan sekadar daftar tautan.
    - **Tahap 2, review setelah implementasi.** Subagent terpisah membandingkan hasil dengan referensi tahap 1, `DESIGN-SYSTEM.md`, anti-template AI (aturan 10), dan kualitas UI minimum (aturan 11). Subagent menandai elemen yang tidak punya dasar: warna/font/spacing di luar design system, copy karangan, pola tanpa rujukan. Temuan di dalam scope diperbaiki sampai tuntas (aturan 21).
    - **Tidak mengarang.** Setiap keputusan desain yang penting (layout, hierarki, palet, tipografi, pola interaksi) harus bisa ditunjuk ke referensi atau `DESIGN-SYSTEM.md`. Jika tidak ada dasarnya, berhenti dan tanyakan (aturan 15), jangan menebak.
    - **Subagent hanya riset dan review, tidak menulis.** Subagent tidak mengubah file, tidak mengunduh gambar ke repo, dan tidak membuat artefak di proyek. Hasilnya ringkasan teks: sumber (URL), pola yang menonjol, alasan relevansi, dan temuan review. Referensi hanya untuk inspirasi: jangan menjiplak desain, aset, atau gambar milik orang lain.
    - **Verifikasi hasil subagent.** Agen utama memeriksa temuan sebelum dijadikan dasar keputusan. URL harus benar-benar ada dan tidak boleh dikarang (aturan 14).
    - **Tetap tunduk pada aturan lain.** Hanya mencakup scope task (aturan 1), tidak memakai gambar referensi sebagai aset produk (aturan 22), dan pengecekan UI di browser tetap mengikuti aturan 17.
    - **Jika sumber tidak bisa diakses** (misalnya Pinterest meminta login), subagent memakai sumber lain dan mencatatnya.
    - **Jika subagent tidak tersedia**, agen utama melakukan riset dan review sendiri dengan batasan yang sama dan mencatat alasannya di laporan akhir.
    - **Pencatatan.** Di bagian "Asumsi & keputusan" pada laporan akhir, cantumkan sumber referensi, keputusan desain yang diambil darinya, hasil review subagent, dan bahwa kedua tahap dilakukan lewat subagent.
19. **Testing tidak menyentuh produksi.** Semua testing (unit, integrasi, E2E, pengecekan browser, audit error) hanya dijalankan di lingkungan lokal atau staging, tidak pernah terhadap database, storage, layanan pihak ketiga, atau URL produksi. Pastikan `DATABASE_URL` dan env lain yang aktif saat testing mengarah ke non-produksi sebelum menjalankan test; jika tidak bisa dipastikan, berhenti dan tanyakan (aturan 15). Dilarang menjalankan perintah yang mengubah atau menghapus data produksi (migrasi, seed, reset, `drop`, `truncate`) kecuali diperintahkan eksplisit. Jangan memakai kredensial produksi untuk testing. Akun login test (aturan 8) hanya dibuat di lingkungan non-produksi.
20. **Minimalkan migration baru; gabungkan ke migration yang sudah ada.** Di lingkungan dev, jangan membuat file migration baru kecuali benar-benar dibutuhkan. Jika perubahan skema tidak sangat dibutuhkan sebagai migration terpisah, implementasikan dengan mengubah migration yang sudah ada (pilih yang paling relevan dengan tabel/modul terkait), apa pun nama migration barunya (`add_...`, `update_...`, `alter_...`).
    - Migration baru hanya boleh dibuat jika **sangat dibutuhkan**, yaitu salah satu dari:
      (a) migration yang ada sudah diterapkan di staging/produksi atau sudah dipakai branch/anggota tim lain, sehingga mengubahnya akan merusak riwayat migrasi;
      (b) perubahan tidak bisa dipetakan secara wajar ke migration yang ada;
      (c) diperintahkan eksplisit.
    - Jika ragu apakah suatu migration "sangat dibutuhkan", berhenti dan tanyakan (aturan 15).
    - Setelah mengubah migration yang ada, terapkan ulang (reset) hanya pada database lokal/dev, dan verifikasi dengan `npm run build` (aturan 4).
    - Catat di laporan akhir ("Asumsi & keputusan"): migration mana yang diubah dan alasannya.
    - Aturan ini tetap tunduk pada aturan 19: migrasi, reset, atau perubahan skema tidak pernah dijalankan terhadap produksi. Pastikan `DATABASE_URL` mengarah ke non-produksi sebelum reset.
21. **Perbaikan tuntas, tanpa sisa.** Setiap perbaikan (bug, error, celah keamanan, dan sejenisnya) dikerjakan sampai selesai. Tidak boleh ada error, bug, atau masalah terkait yang tertinggal di dalam scope task.
    - Cari akar masalah, bukan hanya gejalanya. Telusuri apakah masalah yang sama muncul di tempat lain dalam scope task (file/modul terkait) dan perbaiki semuanya.
    - Setelah setiap perbaikan, jalankan ulang verifikasi yang relevan (build, lint, typecheck, test, pengecekan browser untuk UI) dan ulangi siklus perbaiki → verifikasi sampai tidak ada error, bug, atau regresi yang tersisa (aturan 4 dan 14).
    - Error, bug, atau regresi yang muncul akibat perbaikan itu sendiri termasuk dalam scope dan wajib diperbaiki juga.
    - Jangan menutupi masalah: dilarang menyembunyikan error, memakai `@ts-ignore`/`eslint-disable`/`catch` kosong, melonggarkan test atau konfigurasi, atau memakai workaround sementara/TODO sebagai pengganti perbaikan yang sebenarnya.
    - Aturan ini tidak memperluas scope (aturan 1). Masalah yang sudah ada sebelumnya dan berada di luar scope hanya dilaporkan di bagian "Di luar scope" (aturan 16), tidak diperbaiki.
    - Jika perbaikan tidak bisa dituntaskan (misalnya butuh keputusan, akses, atau perubahan di luar scope), berhenti dan laporkan apa adanya di bagian "Belum selesai/risiko" (aturan 6 dan 14). Jangan mengklaim selesai.
22. **Gambar dari sumber berlisensi.** Jika task membutuhkan gambar (foto, ilustrasi, atau aset visual lain), cari di Google Images atau website penyedia gambar (Unsplash, Pexels, Pixabay, dan sejenisnya). Jangan memakai gambar placeholder (aturan 10) dan jangan mengarang URL gambar.
    - **Lisensi wajib jelas.** Hanya pakai gambar yang boleh dipakai untuk keperluan komersial (CC0, atau lisensi resmi Unsplash/Pexels/Pixabay). Di Google Images, gunakan filter hak penggunaan ("Creative Commons licenses" atau "Commercial & other licenses") dan telusuri sampai ke halaman sumber aslinya untuk memastikan lisensinya. Dilarang memakai gambar bergambar air (watermark) stok, gambar milik situs lain, atau gambar yang lisensinya tidak jelas hanya karena muncul di hasil pencarian. Jika ragu, jangan dipakai dan cari yang lain.
    - **Relevan dan bermakna.** Gambar harus sesuai konteks halaman dan konten nyata, bukan foto stok generik yang terasa template (aturan 10) dan bukan data dummy/mockup (aturan 8).
    - **Simpan lokal dan optimalkan.** Unduh hanya gambar yang benar-benar dipakai, simpan di folder aset sesuai struktur proyek, dan optimalkan (format modern, dimensi sesuai, `next/image` jika memakai Next.js). Jangan hotlink ke URL pihak ketiga kecuali diperintahkan eksplisit. Gambar kandidat yang tidak dipakai tidak boleh masuk repo, dan file sementara hasil pencarian dihapus (aturan 7).
    - **Aksesibel.** Gambar bermakna wajib punya alt text yang deskriptif, dan tampilan harus tetap rapi saat gambar loading atau gagal dimuat (aturan 11).
    - **Atribusi dan pencatatan.** Jika lisensi mensyaratkan atribusi, cantumkan sesuai syaratnya. Untuk setiap gambar yang dipakai, catat sumber (URL halaman asli), nama pembuat, dan lisensinya di bagian "Asumsi & keputusan" pada laporan akhir.
    - **API penyedia.** Jika memakai API penyedia gambar (misalnya Unsplash API), API key hanya lewat environment variable dan didaftarkan di `.env.example` dengan nilai placeholder (aturan 13).
    - **Bedakan dari aturan 18.** Gambar referensi desain dari Pinterest/Dribbble dan sejenisnya hanya untuk inspirasi dan tidak boleh masuk repo. Aturan 22 berlaku untuk gambar yang dipakai sebagai aset produk.
    - **Jika buntu.** Jika sumber tidak bisa diakses atau tidak ada gambar berlisensi yang cocok, berhenti dan tanyakan (aturan 15). Jangan beralih ke gambar tanpa lisensi yang jelas.
