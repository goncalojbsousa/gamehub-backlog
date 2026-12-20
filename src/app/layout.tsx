import { PlanSync } from '@/src/components/plan/plan-sync';
import { SeasonFx } from '@/src/components/season/season-fx';
import { ChatLauncher } from '@/src/components/chat/chat-launcher';
import { WebVitals } from '@/src/components/perf/web-vitals';
import { ClarityRoot } from '@/src/components/clarity/clarity-root';
import OfflineReady from '@/src/components/perf/offline-ready';
import { GamepadReady } from '@/src/components/perf/gamepad-ready';
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { UserProvider } from "@/src/context/userContext";
import { ThemeProvider } from "@/src/context/themeContext";
import { LanguageProvider } from "@/src/context/languageContext";
import { GameStatusProvider } from "@/src/context/gameStatusContext";
import { PlayerProvider } from "@/src/context/playerContext";
import BannedUserMessage from "@/src/components/banned-user-message";
import { SignInSavedToast } from "@/src/components/sign-in-saved-toast";
import { DailyReminder } from "@/src/components/daily/daily-reminder";
import { BirthYearSheet } from "@/src/components/age/birth-year-sheet";
import LocaleCookieSync from "@/src/components/locale-cookie-sync";
import LanguageAutoNote from "@/src/components/language-auto-note";
import KidMode from "@/src/components/age/kid-mode";
import { defaultLocale, locales, LOCALE_STORAGE_KEY } from "@/src/constants/locales";
import { translations } from "@/src/constants/translations";
import { OG_LOCALES } from "@/src/constants/ogLocales";
import { SITE_URL } from "@/src/lib/site";
import { DEFAULT_OG_IMAGE } from "@/src/lib/seo/meta";
import { DocumentTitle } from "@/src/components/seo/document-title";

const inter = Inter({ subsets: ["latin"] });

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

/**
 * Metadata in the default language: reading the visitor's language here would
 * force every page to be rendered per request. Crawlers send no cookie, so they
 * have always seen this version.
 */
export function generateMetadata(): Metadata {
  const locale = defaultLocale;
  const t = translations[locale];
  const title = t["meta.title"];
  const description = t["meta.description"];

  const verification = {
    ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
    ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
  };

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    applicationName: "Game9K",
    authors: [{ name: "Game9K", url: SITE_URL }],
    creator: "Game9K",
    publisher: "Game9K",
    // Every page names its own address, without query strings (tracking
    // parameters, sorting): "./" resolves to the page's path. Pages whose
    // address carries meaning (a game, a category list) set it themselves.
    alternates: { canonical: "./" },
    // Indexing is the default; Google may show a large preview of the share image and long snippets.
    // No index/follow here: a page that says noindex (or the 404) must not also say index.
    robots: { googleBot: { "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
    // Owner-provided codes for Google Search Console / Bing Webmaster (reports/seo/README.md).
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
    // No hreflang: every language lives at the same address (the choice is stored on the device).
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
 * Theme and language are applied by the inline script before the first paint;
 * who is signed in arrives through `SessionProvider` afterwards.
 */
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={defaultLocale} dir="ltr" suppressHydrationWarning>
      <head>
        {/* Nearly every page shows game covers from these two image hosts. */}
        <link rel="preconnect" href="https://img.gamepix.com" />
        <link rel="preconnect" href="https://img.gamemonetize.com" />
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('darkMode') === 'true' ? 'dark' : 'light';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {
                  document.documentElement.setAttribute('data-theme', 'light');
                }
                try {
                  var dirs = ${JSON.stringify(Object.fromEntries(locales.map((l) => [l.code, l.dir])))};
                  var lang = localStorage.getItem('${LOCALE_STORAGE_KEY}');
                  if (lang && dirs[lang]) {
                    document.documentElement.lang = lang;
                    document.documentElement.dir = dirs[lang];
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-background text-color_text transition-colors duration-200`} suppressHydrationWarning>
        <LanguageProvider>
          <LocaleCookieSync />
          <DocumentTitle />
          <ThemeProvider>
          <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
            <UserProvider>
              <GameStatusProvider>
                <PlayerProvider>
                  <BannedUserMessage />
                  <SignInSavedToast />
                  <DailyReminder />
                  <BirthYearSheet />
                  <PlanSync />
                  <SeasonFx />
                  {children}
                  <ChatLauncher />
                  <LanguageAutoNote />
                  {/* EMB-1: hides tracking game players from a known under-18 (globals.css). */}
                  <KidMode />
                  <WebVitals />
                  {/* Microsoft Clarity: nothing without NEXT_PUBLIC_CLARITY_ID, and only after an adult agrees (doc 37). */}
                  {process.env.NEXT_PUBLIC_CLARITY_ID ? <ClarityRoot /> : null}
                  <OfflineReady />
                  <GamepadReady />
                </PlayerProvider>
              </GameStatusProvider>
            </UserProvider>
          </SessionProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

