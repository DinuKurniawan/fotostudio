import type { MetadataRoute } from "next";
import { isJobOpen } from "@/lib/jobs";
import { getPublicCategories, getPublicJobs, getPublicPosts } from "@/lib/public/queries";
import { siteConfig } from "@/lib/site-config";

const SITE = (process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url).replace(/\/$/, "");

const STATIC_ROUTES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/layanan", changeFrequency: "weekly", priority: 0.9 },
  { path: "/portofolio", changeFrequency: "weekly", priority: 0.8 },
  { path: "/studio", changeFrequency: "monthly", priority: 0.8 },
  { path: "/tentang-kami", changeFrequency: "monthly", priority: 0.7 },
  { path: "/kontak", changeFrequency: "monthly", priority: 0.7 },
  { path: "/testimoni", changeFrequency: "monthly", priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.6 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.6 },
  { path: "/karier", changeFrequency: "weekly", priority: 0.5 },
  { path: "/syarat-ketentuan", changeFrequency: "yearly", priority: 0.3 },
  { path: "/kebijakan-privasi", changeFrequency: "yearly", priority: 0.3 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, posts, jobs] = await Promise.all([
    getPublicCategories(),
    getPublicPosts(),
    getPublicJobs(),
  ]);

  return [
    ...STATIC_ROUTES.map((route) => ({
      url: `${SITE}${route.path}`,
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    })),
    ...categories
      .filter((category) => category.tampil)
      .map((category) => ({
        url: `${SITE}/portofolio/${category.slug}`,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ...posts.map((post) => ({
      url: `${SITE}/blog/${post.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...jobs
      .filter((job) => isJobOpen(job))
      .map((job) => ({
        url: `${SITE}/karier/${job.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.4,
      })),
  ];
}
