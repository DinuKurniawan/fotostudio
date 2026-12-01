import type { Metadata } from "next";
import { LegalShell, legalMetadata } from "@/components/public/legal-shell";
import { PRIVACY } from "@/data/legal";

export const metadata: Metadata = legalMetadata(PRIVACY);

export default function PrivacyPage() {
  return <LegalShell doc={PRIVACY} />;
}
