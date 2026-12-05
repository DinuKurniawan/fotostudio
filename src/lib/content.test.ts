import test from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_ABOUT,
  DEFAULT_FAQ,
  DEFAULT_FOOTER_TAGLINE,
  DEFAULT_HOME,
  DEFAULT_PRIVACY,
  DEFAULT_SITE_PROFILE,
  DEFAULT_TERMS,
  aboutSchema,
  faqContentSchema,
  homeSchema,
  legalDocSchema,
  siteProfileSchema,
} from "./content";

test("content defaults survive a JSON round-trip through site_settings", () => {
  for (const [schema, value] of [
    [siteProfileSchema, DEFAULT_SITE_PROFILE],
    [homeSchema, DEFAULT_HOME],
    [aboutSchema, DEFAULT_ABOUT],
    [faqContentSchema, DEFAULT_FAQ],
    [legalDocSchema, DEFAULT_TERMS],
    [legalDocSchema, DEFAULT_PRIVACY],
  ] as const) {
    const stored = JSON.parse(JSON.stringify(value));
    const parsed = schema.safeParse(stored);
    assert.equal(parsed.success, true);
    assert.deepEqual(parsed.success ? parsed.data : null, value);
  }
});

test("a home document saved before showreel existed still parses", () => {
  const legacy = JSON.parse(JSON.stringify(DEFAULT_HOME)) as {
    hero: Record<string, unknown>;
  };
  delete legacy.hero.showreel;

  const parsed = homeSchema.parse(legacy);
  assert.deepEqual(parsed.hero.showreel, { url: "", label: "Watch Showreel", duration: "" });
});

test("a site profile saved before the footer tagline existed still parses", () => {
  const legacy = JSON.parse(JSON.stringify(DEFAULT_SITE_PROFILE)) as Record<string, unknown>;
  delete legacy.footerTagline;

  const parsed = siteProfileSchema.parse(legacy);
  assert.equal(parsed.footerTagline, DEFAULT_FOOTER_TAGLINE);
});

test("content schemas reject unsafe image and link fields", () => {
  const badHome = structuredClone(DEFAULT_HOME);
  badHome.hero.image.src = "javascript:alert(1)";
  assert.equal(homeSchema.safeParse(badHome).success, false);

  const badShowreel = structuredClone(DEFAULT_HOME);
  badShowreel.hero.showreel.url = "https://example.com/video";
  assert.equal(homeSchema.safeParse(badShowreel).success, false);

  const badProfile = structuredClone(DEFAULT_SITE_PROFILE);
  badProfile.socials = [{ label: "Instagram", href: "http://instagram.com" }];
  assert.equal(siteProfileSchema.safeParse(badProfile).success, false);
});

test("legal documents reject a malformed stored shape", () => {
  assert.equal(legalDocSchema.safeParse({ slug: "syarat-ketentuan" }).success, false);
  assert.equal(legalDocSchema.safeParse(null).success, false);
});
