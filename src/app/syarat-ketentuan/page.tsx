import type { Metadata } from "next";
import { LegalShell, legalMetadata } from "@/components/public/legal-shell";
import { TERMS } from "@/data/legal";

export const metadata: Metadata = legalMetadata(TERMS);

export default function TermsPage() {
  return <LegalShell doc={TERMS} />;
}
