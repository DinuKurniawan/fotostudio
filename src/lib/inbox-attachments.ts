/** Contact-form attachment rules. Kept free of Node APIs so the client form and
 *  the server route validate the same limits. Magic-byte checks stay server-side
 *  in `sniffAttachmentType`. */

export const ATTACHMENT_MAX_FILES = 3;
export const ATTACHMENT_MAX_BYTES = 5 * 1024 * 1024;
export const ATTACHMENT_TOTAL_MAX_BYTES = 12 * 1024 * 1024;

export const ATTACHMENT_TYPES = {
  pdf: { ext: "pdf", contentType: "application/pdf" },
  jpg: { ext: "jpg", contentType: "image/jpeg" },
  png: { ext: "png", contentType: "image/png" },
} as const;

export type AttachmentKind = keyof typeof ATTACHMENT_TYPES;

/** The browser-declared type is a hint; the server still sniffs the bytes. */
export function declaredAttachmentKind(type: string): AttachmentKind | null {
  if (type === "application/pdf") return "pdf";
  if (type === "image/jpeg" || type === "image/jpg") return "jpg";
  if (type === "image/png") return "png";
  return null;
}

export function sniffAttachmentType(bytes: Uint8Array): AttachmentKind | null {
  const pdf = [0x25, 0x50, 0x44, 0x46, 0x2d];
  if (bytes.length >= 5 && pdf.every((value, index) => bytes[index] === value)) return "pdf";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((value, index) => bytes[index] === value)) return "png";
  return null;
}

export function safeAttachmentName(name: string, fallback = "lampiran"): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const cleaned = base.replace(/[\u0000-\u001f\u007f"]/g, "").trim().slice(0, 120);
  return cleaned || fallback;
}
