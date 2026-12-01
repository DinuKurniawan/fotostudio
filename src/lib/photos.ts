import type { CategorySlug } from "@/lib/categories";

/** A published photo as the public site consumes it. Rows come from the
 *  database via `src/lib/public/queries.ts`; nothing is bundled as fake data. */
export type Photo = {
  id: string;
  kategori: CategorySlug;
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
};
