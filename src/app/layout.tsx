import { PlanSync } from '@/src/components/plan/plan-sync';
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import UserDataFetcher from "@/src/context/userDataFetcher";
import { ThemeProvider } from "@/src/context/themeContext";
import { LanguageProvider } from "@/src/context/languageContext";
import { GameStatusProvider } from "@/src/context/gameStatusContext";
import { PlayerProvider } from "@/src/context/playerContext";
import BannedUserMessage from "@/src/components/banned-user-message";
import { SignInSavedToast } from "@/src/components/sign-in-saved-toast";
import { DailyReminder } from "@/src/components/daily/daily-reminder";
import { BirthYearSheet } from "@/src/components/age/birth-year-sheet";
import LocaleCookieSync from "@/src/components/locale-cookie-sync";
import { locales } from "@/src/constants/locales";
import { localeFromCookie } from "@/src/lib/localeFromCookie";
import { translations } from "@/src/constants/translations";
import { OG_LOCALES } from "@/src/constants/ogLocales";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXTAUTH_URL || "game9khub.vercel.app";
  const locale = await localeFromCookie();
  const t = translations[locale];
  const title = t["meta.title"];
  const description = t["meta.description"];

  return {
    title,
    description,
    keywords: [t["meta.keywordBacklog"], t["meta.keywordVideoGames"], t["meta.keywordTracker"], "Game9K"],
    authors: [{ name: "Gonçalo Sousa" }],
    // Explicit icon set: the App Router picks up src/app/favicon.ico on its own,
    // but the home-screen and share surfaces need the 9K tile named here.
    icons: {
      icon: [
        { url: "/favicon.ico", sizes: "any" },
        { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
      ],
      apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    },
    applicationName: "Game9K",
    // Tell crawlers every language this page exists in
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l.code, `${baseUrl}/`])),
    },
    openGraph: {
      title,
      description,
      // Share cards otherwise show the host name, not the product
      siteName: "Game9K",
      // Open Graph wants a region-qualified tag (pt_BR), not a bare language
      locale: OG_LOCALES[locale],
      alternateLocale: locales.filter((l) => l.code !== locale).map((l) => OG_LOCALES[l.code]),
      images: [
        {
          url: `${baseUrl}/url-image.webp`,
          width: 1200,
          height: 630,
          alt: t["a11y.ogImage"],
        },
      ],
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Same cookie the metadata reads: without it the server would announce every
  // visitor as English (and LTR) until the client boundary took over.
  const locale = await localeFromCookie();
  const dir = locales.find((l) => l.code === locale)?.dir ?? "ltr";

  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      <head>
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
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-background text-color_text transition-colors duration-200`} suppressHydrationWarning>
        <LanguageProvider>
          <LocaleCookieSync />
          <ThemeProvider>
          <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
            <UserDataFetcher>
              <GameStatusProvider>
                <PlayerProvider>
                  <BannedUserMessage />
                  <SignInSavedToast />
                  <DailyReminder />
                  <BirthYearSheet />
                  <PlanSync />
                  {children}
                </PlayerProvider>
              </GameStatusProvider>
            </UserDataFetcher>
          </SessionProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

