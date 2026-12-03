import type { Metadata } from "next";
import { LegalShell, legalMetadata } from "@/components/public/legal-shell";
import { getPublicLegal } from "@/lib/content-store";
import { PRIVACY } from "@/data/legal";

export const metadata: Metadata = legalMetadata(PRIVACY);

export default async function PrivacyPage() {
  const doc = await getPublicLegal("kebijakan-privasi");
  return <LegalShell doc={doc} />;
}
