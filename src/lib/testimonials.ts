/** An approved testimonial. `kategori` mirrors `sesi` so the existing filter
 *  UI keeps working without inventing a second taxonomy. */
export type Review = {
  id: string;
  kutipan: string;
  nama: string;
  kategori: string;
  sesi: string;
  rating: number;
  tanggal: string;
  foto: string | null;
  fotoAlt: string | null;
};

/** A brand row from the database, shaped for the public client sections. */
export type Client = {
  id: string;
  nama: string;
  sektor: string;
  pekerjaan: string;
  hasil: string;
  logo: string;
};

export function reviewCategories(reviews: Review[]): string[] {
  return Array.from(new Set(reviews.map((review) => review.kategori)));
}

export function ratingSummary(reviews: Review[]) {
  if (reviews.length === 0) return { average: 0, count: 0, distribution: [0, 0, 0, 0, 0] };
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const distribution = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((review) => review.rating === star).length,
  );
  return {
    average: Math.round((total / reviews.length) * 10) / 10,
    count: reviews.length,
    distribution,
  };
}

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatReviewDate(value: string): string {
  return dateFormat.format(new Date(value));
}
