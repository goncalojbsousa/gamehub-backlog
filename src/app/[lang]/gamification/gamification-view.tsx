'use client';

import dynamic from 'next/dynamic';
import { Footer } from '@/src/components/footer';
import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { localePath } from '@/src/lib/i18n/locale-path';
import type { LedgerRow } from '@/src/lib/player/ledger-days';
import { ProgressPanel, RulesPanel } from '@/src/components/progress/progress-panel';
import { TodayPanel } from '@/src/components/progress/today-panel';
import { BadgesPanel } from '@/src/components/progress/badges-panel';
import type { AchievementGame } from '@/src/lib/achievements/catalog';

// The map brings the garage's and the station's words with it, and sits under the first screen: loaded after the page.
const JourneyMap = dynamic(() => import('./journey-map/journey-map').then((m) => m.JourneyMap), {
  ssr: false,
  loading: () => <div className="min-h-[40rem] rounded-lg border border-border_detail bg-color_sec" aria-hidden />,
});
// Doc 154 · loaded after the page: it waits for this device's book anyway. Its box keeps the place.
const GamesPanel = dynamic(() => import('@/src/components/achievements/games-panel').then((m) => m.GamesPanel), {
  ssr: false,
  loading: () => <div className="min-h-48 rounded-lg border border-border_detail bg-color_sec" aria-hidden />,
});
// Signed-in players only, after their own request: never part of the first load.
const LedgerPanel = dynamic(() => import('@/src/components/progress/ledger-panel').then((m) => m.LedgerPanel), { ssr: false });
const MyGroupBadges = dynamic(() => import('./group-badges/badges-view').then((m) => m.MyGroupBadges), { ssr: false });
const PassportInvite = dynamic(() => import('@/src/components/year-passport/invite'), { ssr: false });

/**
 * /gamification (docs/nghiep-vu/160-nang-cap-trang-hanh-trinh.md). In the order a player needs it:
 *
 *  1. **Level** — where I am and how far the next level is;
 *  2. **Today** — streak, this week, three small goals, one button into a game;
 *  3. **Journey map** — the nine levels and what each chest holds;
 *  4. **Badges**, then **achievements by game** (doc 154), then the year's passport;
 *  5. for reference, folded or short: the last XP, how XP is earned, friend groups (`#family`, for old links).
 *
 * Errors are shown inline — the page never dead-ends.
 */

/** `achievements`: the games that have a set, from the server. */
export default function GamificationView({ achievements }: { achievements: AchievementGame[] }) {
  const { t, locale } = useLanguage();
  const { isAuthenticated, isLoading } = useUser();
  const totalXp = useOptionalPlayer()?.progress?.totalXp;
  const [ledger, setLedger] = useState<LedgerRow[] | null>(null);

  // Read again when the XP changed or the player comes back to the tab, not on a timer: a page left open asked every minute.
  useEffect(() => {
    if (!isAuthenticated) return;
    let live = true;
    const load = () =>
      fetch('/api/gamification/me', { credentials: 'same-origin' })
        .then((res) => (res.ok ? res.json() : null))
        .then((me: { ledger?: LedgerRow[] } | null) => {
          if (live && Array.isArray(me?.ledger)) setLedger(me.ledger);
        })
        // The ledger is an extra: left out until the next time.
        .catch(() => undefined);
    const back = () => {
      if (!document.hidden) void load();
    };
    void load();
    document.addEventListener('visibilitychange', back);
    return () => {
      live = false;
      document.removeEventListener('visibilitychange', back);
    };
  }, [isAuthenticated, totalXp]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
        <div className="container mx-auto max-w-5xl px-4 py-8">
          <header className="mb-6">
            <h1 className="text-3xl font-bold text-color_text sm:text-4xl">{t('gamif.title')}</h1>
            <p className="mt-2 max-w-2xl text-color_text_sec">{t('gamif.subtitle')}</p>
            {/* Related pages as chips: 44px tall and one swipeable row on a phone, so the level card stays on the first screen. */}
            <nav aria-label={t('gamif.title')} className="scrollbar-hide -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 text-sm sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {(
                [
                  ['/daily', 'daily.title'],
                  ['/me/notebook', 'learn.title'],
                  ['/me/skills', 'skills.title'],
                  ['/me/recap', 'recap.title'],
                  ['/me/challenges', 'mych.title'],
                  ['/me/time', 'time.title'],
                  ['/friends', 'friends.title'],
                ] as const
              ).map(([href, key]) => (
                <Link
                  key={href}
                  href={href}
                  className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-border_detail bg-color_sec px-4 font-medium text-color_text transition-colors hover:border-color_accent hover:text-color_accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent"
                >
                  {t(key)}
                </Link>
              ))}
            </nav>
          </header>

          <div className="space-y-6">
            <ProgressPanel />
            <TodayPanel />
            <JourneyMap />
            <BadgesPanel />
            {/* S7: group planet and storyline badges (doc 20 §3). */}
            {isAuthenticated ? <MyGroupBadges /> : null}
            <GamesPanel games={achievements} />
            <PassportInvite />

            {isAuthenticated ? (
              ledger ? <LedgerPanel rows={ledger} /> : null
            ) : isLoading ? null : (
              <section className="rounded-lg border border-border_detail bg-color_sec p-6 text-center">
                <h2 className="text-xl font-semibold text-color_text">{t('gamif.signInTitle')}</h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-color_text_sec">{t('gamif.signInText')}</p>
                <a
                  href={`/auth/sign-in?callbackUrl=${encodeURIComponent(localePath('/gamification', locale))}`}
                  className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 text-sm font-semibold text-white dark:text-background transition-colors hover:opacity-90"
                >
                  {t('nav.signIn')}
                </a>
              </section>
            )}
            <RulesPanel />

            {/* C3: the family corner moved into friend groups. */}
            <section id="family" className="rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6 scroll-mt-28">
              <h2 className="text-lg font-semibold text-color_text">{t('friends.title')}</h2>
              <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('friends.subtitle')}</p>
              <Link href="/friends" className="mt-3 inline-flex min-h-11 items-center rounded-lg border border-border_detail px-5 text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                {t('friends.title')}
              </Link>
            </section>
          </div>
        </div>
        <div className="mt-16">
          <Footer />
        </div>
      </div>
    </>
  );
}
