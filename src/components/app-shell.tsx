import { Inter } from "next/font/google";
import "@/src/app/globals.css";
import { PlanSync } from '@/src/components/plan/plan-sync';
import { SeasonFx } from '@/src/components/season/season-fx';
import { ChatLauncher } from '@/src/components/chat/chat-launcher';
import { WebVitals } from '@/src/components/perf/web-vitals';
import { ClarityRoot } from '@/src/components/clarity/clarity-root';
import OfflineReady from '@/src/components/perf/offline-ready';
import { GamepadReady } from '@/src/components/perf/gamepad-ready';
import { SessionProvider } from "next-auth/react";
import { UserProvider } from "@/src/context/userContext";
import { ThemeProvider } from "@/src/context/themeContext";
import { LanguageProvider } from "@/src/context/languageContext";
import { GameStatusProvider } from "@/src/context/gameStatusContext";
import { PlayerProvider } from "@/src/context/playerContext";
import BannedUserMessage from "@/src/components/banned-user-message";
import { SignInSavedToast } from "@/src/components/sign-in-saved-toast";
import { PasskeyInvite } from "@/src/components/passkey/passkey-invite";
import { DailyReminder } from "@/src/components/daily/daily-reminder";
import { BirthYearSheet } from "@/src/components/age/birth-year-sheet";
import LanguageAutoNote from "@/src/components/language-auto-note";
import KidMode from "@/src/components/age/kid-mode";
import { NewsSlot } from "@/src/components/news/news-slot";
import { NewsStrip } from "@/src/components/news/news-strip";
import { dirOf, type LocaleCode } from "@/src/constants/locales";

const inter = Inter({ subsets: ["latin"] });

/**
 * The document around every page: <html lang dir>, the theme script and the
 * providers. Used by the root layout (`src/app/[lang]/layout.tsx`) and by the
 * page for addresses that match nothing (`src/app/global-not-found.tsx`), so
 * both look and behave alike (doc 52).
 */
export function AppShell({ locale, children }: { locale: LocaleCode; children: React.ReactNode }) {
  const dir = dirOf(locale);
  return (
    <html lang={locale} dir={dir} suppressHydrationWarning>
      {/* eslint-disable-next-line @next/next/no-head-element -- the App Router's own <head>: this is the root layout's document */}
      <head>
        {/* Nearly every page shows game covers from these two image hosts. */}
        <link rel="preconnect" href="https://img.gamepix.com" />
        <link rel="preconnect" href="https://img.gamemonetize.com" />
        {/* A picture that does not load is marked before the browser draws its broken-picture icon
            (globals.css hides it); GameCover then puts the game's name in its place. */}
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
              addEventListener('error', function (e) { if (e.target.tagName === 'IMG') e.target.setAttribute('data-broken', ''); }, true);
              addEventListener('load', function (e) { if (e.target.tagName === 'IMG') e.target.removeAttribute('data-broken'); }, true);
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-background text-color_text transition-colors duration-200`} suppressHydrationWarning>
        <LanguageProvider locale={locale}>
          <ThemeProvider>
          <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
            <UserProvider>
              <GameStatusProvider>
                <PlayerProvider>
                  <BannedUserMessage />
                  <SignInSavedToast />
                  <PasskeyInvite />
                  <DailyReminder />
                  <BirthYearSheet />
                  <PlanSync />
                  <SeasonFx />
                  {/* "Bài khác của Chip": drawn here on the server, shown by <Footer> at the end of every page. */}
                  <NewsSlot strip={<NewsStrip locale={locale} />}>{children}</NewsSlot>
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
