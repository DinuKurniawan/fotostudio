import type { Metadata } from "next";
import { LegalShell, legalMetadata } from "@/components/public/legal-shell";
import { getPublicLegal } from "@/lib/content-store";
import { getPublicDpPercent } from "@/lib/settings-store";
import { applyDpPercent } from "@/lib/payment-copy";
import { TERMS } from "@/data/legal";

export const metadata: Metadata = legalMetadata(TERMS);

export default async function TermsPage() {
  const [doc, dpPercent] = await Promise.all([
    getPublicLegal("syarat-ketentuan"),
    getPublicDpPercent(),
  ]);
  const sections = doc.sections.map((section) => ({
    ...section,
    paragraf: section.paragraf.map((paragraph) => applyDpPercent(paragraph, dpPercent)),
    ...(section.poin
      ? { poin: section.poin.map((item) => applyDpPercent(item, dpPercent)) }
      : {}),
  }));
  return (
    <LegalShell
      doc={{ ...doc, ringkas: applyDpPercent(doc.ringkas, dpPercent), sections }}
    />
  );
}
