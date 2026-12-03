/** Home-page copy that is studio configuration, not database content. Photos,
 *  testimonials, and package cards are read from the database or the official
 *  package config separately. */
export const HOME = {
  hero: {
    eyebrow: "Capturing Moments",
    title: ["Turning Moments", "Into Timeless"],
    script: "Memories",
    description:
      "Studio fotografi yang mengubah momen spontan menjadi kenangan sinematik — cahaya hangat, arahan lembut, dan hasil siap cetak.",
    primaryCta: { label: "Book Now", href: "/booking" },
    secondaryCta: { label: "Lihat Portofolio", href: "/portofolio" },
    showreel: { url: "", label: "Watch Showreel", duration: "" },
  },
  valueProps: [
    {
      icon: "award",
      title: "Kualitas Profesional",
      text: "Retouch warna konsisten, detail tajam, dan grading hangat khas studio.",
    },
    {
      icon: "heart",
      title: "Sesi Personal",
      text: "Arahan pose dan suasana santai untuk kamu yang belum terbiasa di depan kamera.",
    },
    {
      icon: "print",
      title: "Hasil Siap Cetak",
      text: "File resolusi tinggi siap untuk album, dinding, atau undangan digital.",
    },
    {
      icon: "users",
      title: "Alur yang Jelas",
      text: "Rundown sesi, waktu edit, dan serah terima file disepakati sebelum hari-H.",
    },
  ],
  finalCta: {
    title: "Mulai dari tanggal, kami bantu sisanya",
    description: "Cek ketersediaan slot dan konsultasikan kebutuhan sesimu tanpa biaya.",
    cta: { label: "Pesan Sesi", href: "/booking" },
  },
} as const;
