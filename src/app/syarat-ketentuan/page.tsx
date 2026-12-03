import type { Metadata } from "next";
import { LegalShell, legalMetadata } from "@/components/public/legal-shell";
import { getPublicLegal } from "@/lib/content-store";
import { TERMS } from "@/data/legal";

export const metadata: Metadata = legalMetadata(TERMS);

export default async function TermsPage() {
  const doc = await getPublicLegal("syarat-ketentuan");
  return <LegalShell doc={doc} />;
}
