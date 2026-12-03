import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Pinyon_Script } from "next/font/google";
import Script from "next/script";
import { siteConfig } from "@/lib/site-config";
import { getPublicSeoSettings } from "@/lib/settings-store";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const pinyon = Pinyon_Script({
  variable: "--font-script",
  subsets: ["latin"],
  weight: "400",
});

const DESCRIPTION = "Studio fotografi profesional — portofolio dan pemesanan sesi.";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPublicSeoSettings();
  const title = seo.defaultTitle || siteConfig.name;
  const description = seo.defaultDescription || DESCRIPTION;
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? siteConfig.url),
    title,
    description,
    keywords: seo.keywords
      ? seo.keywords.split(",").map((item) => item.trim()).filter(Boolean)
      : undefined,
    openGraph: {
      type: "website",
      locale: "id_ID",
      siteName: siteConfig.name,
      title,
      description,
      images: [siteConfig.ogImage],
    },
    // Only the card type: X falls back to each page's Open Graph title/description/image.
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = {
  themeColor: "#0E0D0C",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const seo = await getPublicSeoSettings();
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${inter.variable} ${cormorant.variable} ${pinyon.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        {seo.measurementId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${seo.measurementId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${seo.measurementId}');`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
