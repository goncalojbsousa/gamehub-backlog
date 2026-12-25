import type { Metadata, Viewport } from "next";
import { isLocaleCode, type LocaleCode } from "@/src/constants/locales";
import { locales } from "@/src/constants/locale-labels";
import { notFound } from "next/navigation";
import { translations } from "@/src/constants/translations";
import { OG_LOCALES } from "@/src/constants/ogLocales";
import { SITE_URL } from "@/src/lib/site";
import { DEFAULT_OG_IMAGE } from "@/src/lib/seo/meta";
import { AppShell } from "@/src/components/app-shell";

/**
 * Phones: with `resizes-content`, Android Chrome shrinks the page when the
 * soft keyboard opens, so fixed sheets (Chip's chat) stay above it instead of
 * being scrolled off the top. iPhone ignores it; there useVisibleBox does the job.
 */
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

/** The 12 languages are built ahead (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md). */
export function generateStaticParams(): Array<{ lang: LocaleCode }> {
  return locales.map((l) => ({ lang: l.code }));
}

type LayoutParams = { params: Promise<{ lang: string }> };

/** The language of the address; the middleware lets only the 12 codes through, anything else is a 404. */
async function langOf(params: LayoutParams["params"]): Promise<LocaleCode> {
  const { lang } = await params;
  if (!isLocaleCode(lang)) notFound();
  return lang;
}

/**
 * Metadata in the page's language, which comes from its address: the page is
 * still built ahead, once per language.
 */
export async function generateMetadata({ params }: LayoutParams): Promise<Metadata> {
  const locale = await langOf(params);
  const t = translations[locale];
  const title = t["meta.title"];
  const description = t["meta.description"];

  // Zalo Developers asks game9k.com to prove it owns the domain before "Đăng nhập bằng Zalo" works there.
  const otherVerification = {
    ...(process.env.BING_SITE_VERIFICATION ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION } : {}),
    ...(process.env.ZALO_SITE_VERIFICATION ? { "zalo-platform-site-verification": process.env.ZALO_SITE_VERIFICATION } : {}),
  };
  const verification = {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(Object.keys(otherVerification).length ? { other: otherVerification } : {}),
  };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "Game9K",
    authors: [{ name: "Game9K", url: SITE_URL }],
    creator: "Game9K",
    publisher: "Game9K",
    // No canonical here: each public page names its own and its 12 versions
    // (seoMetadata, pageMeta). Inherited, it would point every page at one
    // address; "./" would resolve to the inner /vi/... path the middleware uses.
    // Indexing is the default; Google may show a large preview of the share image and long snippets.
    // No index/follow here: a page that says noindex (or the 404) must not also say index.
    robots: { googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    // Owner-provided codes for Google Search Console / Bing Webmaster (reports/seo/README.md) and Zalo Developers.
    ...(Object.keys(verification).length ? { verification } : {}),
    // Explicit icon set: the App Router picks up src/app/favicon.ico on its own,
    // but the home-screen and share surfaces need the 9K tile named here.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    openGraph: {
      type: "website",
      // Share cards otherwise show the host name, not the product
      siteName: "Game9K",
      // No title or description here: each page's own ones fill in its share preview.
      // Open Graph wants a region-qualified tag (pt_BR), not a bare language
      locale: OG_LOCALES[locale],
      alternateLocale: locales.filter((l) => l.code !== locale).map((l) => OG_LOCALES[l.code]),
      images: [DEFAULT_OG_IMAGE],
    },
    twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE.url] },
  };
}

/**
 * The frame around every page. It must not read cookies, headers or the
 * session: one such read makes all pages dynamic, and the visitor waits for a
 * server instead of getting the prebuilt page (docs/async-first-loading.md).
 * The language comes from the address (`params.lang`), so each language is
 * still a prebuilt page. The theme is applied by the inline script before the first paint;
 * who is signed in arrives through `SessionProvider` afterwards.
 */
export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: LayoutParams["params"];
}>) {
  const locale = await langOf(params);
  return <AppShell locale={locale}>{children}</AppShell>;
}

