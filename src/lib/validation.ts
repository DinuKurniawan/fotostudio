import { z } from "zod";

/** Indonesian WhatsApp: 08xx, 628xx, or +628xx, with optional spaces/dashes.
 *  Normalised to 62... before validation so the stored value and regex agree. */
export const waSchema = z
  .string()
  .trim()
  .min(9, "Nomor WhatsApp terlalu pendek.")
  .max(24, "Nomor WhatsApp terlalu panjang.")
  .transform((value) => normaliseWa(value))
  .pipe(
    z
      .string()
      .regex(/^628[1-9][0-9]{6,11}$/, "Gunakan format 08xx, 628xx, atau +62 8xx."),
  );

export function normaliseWa(value: string): string {
  const digits = value.replace(/[^0-9]/g, "");
  if (digits.startsWith("62")) return digits;
  return `62${digits.replace(/^0/, "")}`;
}

export const contactSchema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80, "Nama maksimal 80 karakter."),
  email: z.email("Format email tidak valid.").max(160, "Email maksimal 160 karakter."),
  subjek: z
    .string()
    .trim()
    .min(3, "Subjek minimal 3 karakter.")
    .max(120, "Subjek maksimal 120 karakter."),
  pesan: z
    .string()
    .trim()
    .min(10, "Pesan minimal 10 karakter.")
    .max(2000, "Pesan maksimal 2.000 karakter."),
  /** Hidden field — a real visitor never fills this. */
  honeypot: z.string().max(200, "Honeypot maksimal 200 karakter.").optional().default(""),
  turnstileToken: z
    .string()
    .max(4096, "Token verifikasi tidak valid.")
    .optional()
    .default(""),
});

export type ContactInput = z.infer<typeof contactSchema>;

export type ContactResult =
  | { ok: true }
  | { ok: false; errors: Record<string, string>; message?: string };
