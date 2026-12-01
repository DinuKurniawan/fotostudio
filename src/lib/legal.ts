export type DocSection = { id: string; judul: string; paragraf: string[]; poin?: string[] };

export type LegalDoc = {
  slug: "syarat-ketentuan" | "kebijakan-privasi";
  judul: string;
  ringkas: string;
  diperbarui: string;
  sections: DocSection[];
};
