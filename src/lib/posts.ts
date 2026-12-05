export type Block =
  | { tipe: "p"; teks: string }
  | { tipe: "h2"; teks: string }
  | { tipe: "callout"; teks: string };

/** A published post as the public site consumes it. The database is the only
 *  source; fields the schema does not store are derived (see public/queries). */
export type Post = {
  slug: string;
  judul: string;
  kategori: string;
  ringkas: string;
  ringkasPanjang: string;
  tanggal: string;
  penulis: string;
  waktuBacaMenit: number;
  sampul: string | null;
  sampulAlt: string;
  seoTitle: string;
  seoDescription: string;
  seoImage: string | null;
  isi: Block[];
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value));
}

export function readingTime(post: Post): string {
  return `${post.waktuBacaMenit} menit baca`;
}

/** Headings in order, for the sticky table of contents. */
export function headings(post: Post): { id: string; teks: string }[] {
  return post.isi
    .filter((block): block is { tipe: "h2"; teks: string } => block.tipe === "h2")
    .map((block) => ({ id: slugify(block.teks), teks: block.teks }));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

/** Categories present in the published set, alphabetical. */
export function postCategories(posts: Post[]): string[] {
  return Array.from(new Set(posts.map((post) => post.kategori))).sort();
}
