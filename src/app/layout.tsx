import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import UserDataFetcher from "@/src/context/userDataFetcher";
import { ThemeProvider } from "@/src/context/themeContext";
import { LanguageProvider } from "@/src/context/languageContext";
import { GameStatusProvider } from "@/src/context/gameStatusContext";
import BannedUserMessage from "@/src/components/banned-user-message";
import LocaleCookieSync from "@/src/components/locale-cookie-sync";
import { locales } from "@/src/constants/locales";
import { localeFromCookie } from "@/src/lib/localeFromCookie";
import { translations } from "@/src/constants/translations";
import { OG_LOCALES } from "@/src/constants/ogLocales";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata(): Promise<Metadata> {
  const baseUrl = process.env.NEXTAUTH_URL || "gamehub-project-navy.vercel.app";
  const locale = await localeFromCookie();
  const t = translations[locale];
  const title = t["meta.title"];
  const description = t["meta.description"];

  return {
    title,
    description,
    keywords: [t["meta.keywordBacklog"], t["meta.keywordVideoGames"], t["meta.keywordTracker"], "GameHub"],
    authors: [{ name: "Gonçalo Sousa" }],
    // Tell crawlers every language this page exists in
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l.code, `${baseUrl}/`])),
    },
    openGraph: {
      title,
      description,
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
                <BannedUserMessage />
                {children}
              </GameStatusProvider>
            </UserDataFetcher>
          </SessionProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

