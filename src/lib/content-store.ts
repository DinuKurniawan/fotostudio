import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  DEFAULT_ABOUT,
  DEFAULT_FAQ,
  DEFAULT_HOME,
  DEFAULT_PRIVACY,
  DEFAULT_SITE_PROFILE,
  DEFAULT_TERMS,
  aboutSchema,
  contentKeys,
  faqContentSchema,
  homeSchema,
  legalDocSchema,
  siteProfileSchema,
  withStaticSiteFields,
  type AboutContent,
  type EditableLegalDoc,
  type FaqContent,
  type HomeContent,
  type SiteProfile,
  type SiteProfileData,
} from "@/lib/content";
import type { LegalDoc } from "@/lib/legal";

const TAG = "public-content";

async function readSetting<T>(
  key: string,
  schema: { safeParse: (value: unknown) => { success: true; data: T } | { success: false } },
  fallback: T,
): Promise<T> {
  const row = await prisma.siteSetting.findUnique({ where: { key }, select: { value: true } });
  if (!row) return fallback;
  const parsed = schema.safeParse(row.value);
  if (!parsed.success) return fallback;
  return parsed.data;
}

export async function writeContentSetting(key: string, value: unknown): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value: value as object },
    create: { key, value: value as object },
  });
}

export async function getPublicSiteProfile(): Promise<SiteProfile> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const data = await readSetting<SiteProfileData>(contentKeys.site, siteProfileSchema, DEFAULT_SITE_PROFILE);
  return withStaticSiteFields(data);
}

export async function getPublicHome(): Promise<HomeContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  return readSetting<HomeContent>(contentKeys.home, homeSchema, DEFAULT_HOME);
}

export async function getPublicAbout(): Promise<AboutContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  return readSetting<AboutContent>(contentKeys.about, aboutSchema, DEFAULT_ABOUT);
}

export async function getPublicFaq(): Promise<FaqContent> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  return readSetting<FaqContent>(contentKeys.faq, faqContentSchema, DEFAULT_FAQ);
}

export async function getPublicLegal(slug: "syarat-ketentuan" | "kebijakan-privasi"): Promise<LegalDoc> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const fallback = slug === "syarat-ketentuan" ? DEFAULT_TERMS : DEFAULT_PRIVACY;
  const key = slug === "syarat-ketentuan" ? contentKeys.terms : contentKeys.privacy;
  return readSetting<EditableLegalDoc>(key, legalDocSchema, fallback);
}

/** Dashboard reads must not use the public cache: editors need the latest row. */
export function getManageSiteProfile(): Promise<SiteProfileData> {
  return readSetting<SiteProfileData>(contentKeys.site, siteProfileSchema, DEFAULT_SITE_PROFILE);
}

export function getManageHome(): Promise<HomeContent> {
  return readSetting<HomeContent>(contentKeys.home, homeSchema, DEFAULT_HOME);
}

export function getManageAbout(): Promise<AboutContent> {
  return readSetting<AboutContent>(contentKeys.about, aboutSchema, DEFAULT_ABOUT);
}

export function getManageFaq(): Promise<FaqContent> {
  return readSetting<FaqContent>(contentKeys.faq, faqContentSchema, DEFAULT_FAQ);
}

export function getManageLegal(slug: "syarat-ketentuan" | "kebijakan-privasi"): Promise<EditableLegalDoc> {
  const fallback = slug === "syarat-ketentuan" ? DEFAULT_TERMS : DEFAULT_PRIVACY;
  const key = slug === "syarat-ketentuan" ? contentKeys.terms : contentKeys.privacy;
  return readSetting<EditableLegalDoc>(key, legalDocSchema, fallback);
}
