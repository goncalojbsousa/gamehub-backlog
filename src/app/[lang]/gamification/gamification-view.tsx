'use client';

import dynamic from 'next/dynamic';
import { Footer } from '@/src/components/footer';
import Link from '@/src/components/locale-link';
import { useCallback, useEffect, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { useArcadeGames } from '@/src/lib/arcadeClient';
import { ProgressPanel } from '@/src/components/progress/progress-panel';
import { TodayPanel } from '@/src/components/progress/today-panel';
import { BadgesPanel } from '@/src/components/progress/badges-panel';
import type { AchievementGame } from '@/src/lib/achievements/catalog';
import { JourneyMap } from './journey-map/journey-map';

// Doc 154 · loaded after the page: it waits for this device's book anyway. Its box keeps the place.
const GamesPanel = dynamic(() => import('@/src/components/achievements/games-panel').then((m) => m.GamesPanel), {
  ssr: false,
  loading: () => <div className="min-h-48 rounded-lg border border-border_detail bg-color_sec" aria-hidden />,
});
// Signed-in players only, after their own request: never part of the first load.
const MyGroupBadges = dynamic(() => import('./group-badges/badges-view').then((m) => m.MyGroupBadges), { ssr: false });
const PassportInvite = dynamic(() => import('@/src/components/year-passport/invite'), { ssr: false });

/**
 * /gamification — level, XP, streak, badges (the former /passport) and a
 * pointer to friend groups.
 *
 * Sections:
 *
 *  1. **Your journey** — level, XP progress, hearts, streak, badges and the
 *     last 20 ledger entries (read from `/api/gamification/me`).
 *  2. **Achievements by game** (doc 154) — this device's, joined with the account's.
 *  3. **Friend groups** — the old family corner moved to `/friends` (spec C3);
 *     only a link card remains here, kept at `#family` for old links.
 *
 * Errors are shown inline — the page never dead-ends.
 */

interface MeSnapshot {
  totalXp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  progress: number;
  ledger: Array<{
    id: number;
    eventType: string;
    xp: number;
    playComboId: string | null;
    gameId: number | null;
    createdAt: string;
  }>;
}

const EVENT_KEYS: Record<string, string> = {
  GAME_STARTED: 'gamif.event.GAME_STARTED',
  GAME_COMPLETED: 'gamif.event.GAME_COMPLETED',
  REVIEW_CREATED: 'gamif.event.REVIEW_CREATED',
  THINKING_GAME_PLAYED: 'gamif.event.THINKING_GAME_PLAYED',
  SESSION_ABANDONED: 'gamif.event.SESSION_ABANDONED',
  ROUND_FINISHED: 'gamif.event.ROUND_FINISHED',
  NEW_GAME_TRIED: 'gamif.event.NEW_GAME_TRIED',
  PERSONAL_BEST: 'gamif.event.PERSONAL_BEST',
  DAILY_CHALLENGE_DONE: 'gamif.event.DAILY_CHALLENGE_DONE',
  STREAK_MILESTONE: 'gamif.event.STREAK_MILESTONE',
  MERGE_DEDUP: 'gamif.event.MERGE_DEDUP',
};

function eventLabel(t: (key: never) => string, type: string): string {
  const key = EVENT_KEYS[type];
  return key ? t(key as never) : type;
}

/** `achievements`: the games that have a set, from the server. */
export default function GamificationView({ achievements }: { achievements: AchievementGame[] }) {
  const { t } = useLanguage();
  const { isAuthenticated, isLoading } = useUser();

  const [me, setMe] = useState<MeSnapshot | null>(null);
  const ledgerGames = useArcadeGames((me?.ledger ?? []).map((entry) => entry.playComboId).filter((id): id is string => Boolean(id)));

  const loadAll = useCallback(async () => {
    try {
      const meRes = await fetch('/api/gamification/me', { credentials: 'same-origin' });
      if (meRes.ok) setMe(await meRes.json());
    } catch {
      /* the ledger is an extra: left out, and asked for again by the poll */
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    void loadAll();
    const id = setInterval(loadAll, 60_000);
    return () => clearInterval(id);
  }, [isAuthenticated, loadAll]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
        <div className="container mx-auto max-w-5xl px-4 py-8">
          <header className="mb-8">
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

          <div className="space-y-8">
            {/* Level, XP, streak and badges: guests too (spec B4). */}
            <JourneyMap />
            <TodayPanel />
            <PassportInvite />
            <BadgesPanel />
            <ProgressPanel />
            <GamesPanel games={achievements} />

          {isLoading && !me ? null : !isAuthenticated && !isLoading ? (
            <div className="rounded-lg border border-border_detail bg-color_sec p-8 text-center">
              <h2 className="text-xl font-semibold text-color_text">{t('gamif.signInTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-color_text_sec">{t('gamif.signInText')}</p>
              <a
                href={`/auth/sign-in?callbackUrl=${encodeURIComponent('/gamification')}`}
                className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 text-sm font-semibold text-white dark:text-background transition-colors hover:opacity-90"
              >
                {t('nav.signIn')}
              </a>
            </div>
          ) : (
            <div className="space-y-8">
              {/* S7: group planet and storyline badges (doc 20 §3). */}
              {isAuthenticated ? <MyGroupBadges /> : null}
              {/* ---------------- Ledger (signed in) ---------------- */}
              {me ? (
                <section className="rounded-lg border border-border_detail bg-color_sec p-6">
                    <h2 className="text-lg font-semibold text-color_text">{t('gamif.ledger.title')}</h2>
                    {me.ledger.length === 0 ? (
                      <p className="mt-3 text-sm text-color_text_sec">{t('gamif.ledger.empty')}</p>
                    ) : (
                      <ul className="mt-3 divide-y divide-border_detail">
                        {me.ledger.map((entry) => {
                          const game = entry.playComboId ? ledgerGames.get(entry.playComboId) : undefined;
                          return (
                            <li key={entry.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                              <span className="min-w-0 truncate text-color_text">
                                {eventLabel(t, entry.eventType)}
                                {game ? <span className="text-color_text_sec"> · {game.title}</span> : null}
                              </span>
                              <span className={`shrink-0 font-semibold ${entry.xp < 0 ? 'text-color_text_sec' : 'text-color_success'}`}>
                                {entry.xp < 0 ? entry.xp : `+${entry.xp}`} XP
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                </section>
              ) : null}

              {/* C3: the family corner moved into friend groups. */}
              <section id="family" className="rounded-lg border border-border_detail bg-color_sec p-6 scroll-mt-28">
                <h2 className="text-xl font-semibold text-color_text">{t('friends.title')}</h2>
                <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('friends.subtitle')}</p>
                <Link href="/friends" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-color_accent px-5 text-sm font-semibold text-white dark:text-background hover:opacity-90">
                  {t('friends.title')}
                </Link>
              </section>
            </div>
          )}
          </div>
        </div>
        <div className="mt-16">
          <Footer />
        </div>
      </div>
    </>
  );
}
