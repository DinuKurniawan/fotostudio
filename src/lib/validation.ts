import { z } from "zod";

/** Indonesian WhatsApp: 08xx, 628xx, or +628xx. Normalised to 62... server-side. */
export const waSchema = z
  .string()
  .trim()
  .min(9, "Nomor WhatsApp terlalu pendek.")
  .max(18, "Nomor WhatsApp terlalu panjang.")
  .regex(/^(\+?62|0)8[1-9][0-9]{6,11}$/, "Gunakan format 08xx atau +62 8xx.");

export function normaliseWa(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (digits.startsWith("62")) return digits;
  return `62${digits.replace(/^0/, "")}`;
}

export const contactSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.email("Format email tidak valid."),
  subjek: z.string().trim().min(3, "Subjek minimal 3 karakter.").max(120),
  pesan: z.string().trim().min(10, "Pesan minimal 10 karakter.").max(2000),
  /** Hidden field — a real visitor never fills this. */
  honeypot: z.string().max(200).optional().default(""),
  turnstileToken: z.string().optional().default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string>; message?: string };
