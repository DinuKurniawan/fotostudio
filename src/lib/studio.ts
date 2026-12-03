import { z } from "zod";
import type { StudioKind } from "./studio-kinds";

export { STUDIO_KINDS, STUDIO_KIND_LABEL } from "./studio-kinds";
export type { StudioKind } from "./studio-kinds";

/** Studio content lives in a single `site_settings` row. The dashboard edits
 *  four ordered lists; the public /studio page reads the same shape. Keeping it
 *  in one JSON document avoids a schema migration for what is a handful of rows
 *  and makes every write atomic (see `mutateStudioData`). */
export const STUDIO_KEY = "studio";

const id = z.string().trim().min(1).max(80);
const nama = z.string().trim().min(2, "Nama minimal 2 karakter").max(80, "Nama maksimal 80 karakter");
const urutan = z.number().int().min(0).default(0);
const tampil = z.boolean().default(true);
const foto = z.string().trim().max(500, "Path foto maksimal 500 karakter").default("");

export const studioRoomSchema = z.object({
  id,
  nama,
  deskripsi: z.string().trim().max(600, "Deskripsi maksimal 600 karakter").default(""),
  ukuran: z.string().trim().max(40, "Ukuran maksimal 40 karakter").default(""),
  kapasitas: z.number().int().min(0).max(500).default(1),
  jam: z.string().trim().max(60, "Jam maksimal 60 karakter").default(""),
  foto,
  dapatDipesan: z.boolean().default(true),
  tampil,
  urutan,
});

export const studioSetSchema = z.object({
  id,
  nama,
  deskripsi: z.string().trim().max(600, "Deskripsi maksimal 600 karakter").default(""),
  tag: z.string().trim().max(40, "Tag maksimal 40 karakter").default(""),
  foto,
  tampil,
  urutan,
});

export const studioPropSchema = z.object({
  id,
  nama,
  tag: z.string().trim().max(40, "Tag maksimal 40 karakter").default(""),
  jumlah: z.number().int().min(0).max(10_000).default(1),
  foto,
  tampil,
  urutan,
});

export const studioEquipmentSchema = z.object({
  id,
  nama,
  keterangan: z.string().trim().max(600, "Keterangan maksimal 600 karakter").default(""),
  jumlah: z.number().int().min(0).max(10_000).default(1),
  foto,
  tersedia: z.boolean().default(true),
  tampil,
  urutan,
});

export type StudioRoom = z.infer<typeof studioRoomSchema>;
export type StudioSet = z.infer<typeof studioSetSchema>;
export type StudioProp = z.infer<typeof studioPropSchema>;
export type StudioEquipment = z.infer<typeof studioEquipmentSchema>;

export const studioItemSchemas = {
  ruang: studioRoomSchema,
  tema: studioSetSchema,
  properti: studioPropSchema,
  peralatan: studioEquipmentSchema,
} as const;

export type StudioItem = StudioRoom | StudioSet | StudioProp | StudioEquipment;

export type StudioData = {
  ruang: StudioRoom[];
  tema: StudioSet[];
  properti: StudioProp[];
  peralatan: StudioEquipment[];
};

export function emptyStudioData(): StudioData {
  return { ruang: [], tema: [], properti: [], peralatan: [] };
}

/** Stored JSON is untrusted input too: a malformed or half-written row must
 *  degrade to an empty page, never throw during a public render. */
export const studioDataSchema = z.object({
  ruang: z.array(studioRoomSchema).catch([]),
  tema: z.array(studioSetSchema).catch([]),
  properti: z.array(studioPropSchema).catch([]),
  peralatan: z.array(studioEquipmentSchema).catch([]),
});

export function parseStudioData(value: unknown): StudioData {
  const parsed = studioDataSchema.safeParse(value);
  return parsed.success ? parsed.data : emptyStudioData();
}

export function sortStudioItems<T extends { urutan: number; tampil: boolean }>(items: T[]): T[] {
  return [...items].filter((item) => item.tampil).sort((a, b) => a.urutan - b.urutan);
}

function studioList(data: StudioData, kind: StudioKind): StudioItem[] {
  return data[kind] as StudioItem[];
}

function withStudioList(data: StudioData, kind: StudioKind, items: StudioItem[]): StudioData {
  return { ...data, [kind]: items } as StudioData;
}

export function addStudioEntry(data: StudioData, kind: StudioKind, item: StudioItem): StudioData {
  const list = studioList(data, kind);
  const urutan = list.reduce((max, row) => Math.max(max, row.urutan), -1) + 1;
  return withStudioList(data, kind, [...list, { ...item, urutan } as StudioItem]);
}

export function replaceStudioEntry(data: StudioData, kind: StudioKind, item: StudioItem): StudioData {
  const list = studioList(data, kind);
  const index = list.findIndex((row) => row.id === item.id);
  if (index < 0) throw new Error("Data studio tidak ditemukan");
  const next = [...list];
  next[index] = { ...list[index], ...item, urutan: list[index].urutan } as StudioItem;
  return withStudioList(data, kind, next);
}

/** Deleting renumbers the rest so move up/down stays contiguous. */
export function removeStudioEntry(data: StudioData, kind: StudioKind, id: string): StudioData {
  const list = studioList(data, kind);
  const next = list.filter((row) => row.id !== id);
  if (next.length === list.length) return data;
  return withStudioList(
    data,
    kind,
    next.map((row, urutan) => ({ ...row, urutan }) as StudioItem),
  );
}

export function reorderStudioEntry(
  data: StudioData,
  kind: StudioKind,
  id: string,
  direction: -1 | 1,
): StudioData {
  const sorted = [...studioList(data, kind)].sort((a, b) => a.urutan - b.urutan);
  const index = sorted.findIndex((row) => row.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= sorted.length) return data;
  [sorted[index], sorted[target]] = [sorted[target], sorted[index]];
  return withStudioList(
    data,
    kind,
    sorted.map((row, urutan) => ({ ...row, urutan }) as StudioItem),
  );
}

/** Photos are either a file in this repo (`/images/...`) or the studio's R2
 *  bucket. Anything else is rejected so /studio never points at a hotlinked
 *  host and next/image never hits a non-allowlisted origin. */
export function normaliseStudioPhoto(value: string): string {
  const src = value.trim();
  if (!src) return "";
  if (src.length > 500) throw new Error("Path foto maksimal 500 karakter.");
  const local = src.startsWith("/") && !src.startsWith("//") && !src.includes("\\");
  const base = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
  const remote = Boolean(base && src.startsWith(`${base}/`));
  if (!local && !remote) {
    throw new Error("Foto harus diawali / (mis. /images/studio/...) atau URL storage studio.");
  }
  return src;
}
