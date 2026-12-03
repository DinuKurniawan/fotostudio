/** Values shared with the client manager. Kept apart from `studio.ts` so the
 *  dashboard bundle does not pull zod just for a tab label. */
export const STUDIO_KINDS = ["ruang", "tema", "properti", "peralatan"] as const;
export type StudioKind = (typeof STUDIO_KINDS)[number];

export const STUDIO_KIND_LABEL: Record<StudioKind, string> = {
  ruang: "Ruang",
  tema: "Tema Set",
  properti: "Properti",
  peralatan: "Peralatan",
};
