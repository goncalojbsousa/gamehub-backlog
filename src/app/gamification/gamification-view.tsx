'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { useLanguage } from '@/src/context/languageContext';
import { useUser } from '@/src/context/userContext';
import { useArcadeGames } from '@/src/lib/arcadeClient';
import { ProgressPanel } from '@/src/components/progress/progress-panel';
import { BadgesPanel } from '@/src/components/progress/badges-panel';

/**
 * /gamification — level, XP, streak, badges (the former /passport) and a
 * pointer to friend groups.
 *
 * Sections:
 *
 *  1. **Your journey** — level, XP progress, hearts, streak, badges and the
 *     last 20 ledger entries (read from `/api/gamification/me`).
 *  2. **Friend groups** — the old family corner moved to `/friends` (spec C3);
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

/**
 * `initialMe` arrives from the page's SSR run of the same builder the API
 * route uses, so a signed-in visitor's first paint already carries the data -
 * no post-hydration wait on the API lambda. The client still re-validates on
 * the 60 s poll.
 */
export default function GamificationView({
  initialMe = null,
}: {
  initialMe?: MeSnapshot | null;
}) {
  const { t } = useLanguage();
  const { isAuthenticated } = useUser();

  const [me, setMe] = useState<MeSnapshot | null>(initialMe);
  const [loadError, setLoadError] = useState(false);
  const ledgerGames = useArcadeGames((me?.ledger ?? []).map((entry) => entry.playComboId).filter((id): id is string => Boolean(id)));

  const loadAll = useCallback(async () => {
    try {
      const meRes = await fetch('/api/gamification/me', { credentials: 'same-origin' });
      if (meRes.ok) setMe(await meRes.json());
      setLoadError(false);
    } catch {
      setLoadError(true);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    // SSR already painted the data when it was passed in; the first network
    // round trip is only needed when it was not (and always afterwards as
    // the freshness poll).
    if (!initialMe) void loadAll();
    const id = setInterval(loadAll, 60_000);
    return () => clearInterval(id);
  }, [isAuthenticated, loadAll, initialMe]);

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-background pt-24">
        <div className="container mx-auto max-w-5xl px-4 py-8">
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-color_text sm:text-4xl">{t('gamif.title')}</h1>
            <p className="mt-2 max-w-2xl text-color_text_sec">{t('gamif.subtitle')}</p>
            <p className="mt-3 flex flex-wrap gap-4 text-sm">
              <Link href="/daily" className="font-medium text-color_accent hover:underline">{t('daily.title')}</Link>
              <Link href="/me/skills" className="font-medium text-color_accent hover:underline">{t('skills.title')}</Link>
              <Link href="/me/recap" className="font-medium text-color_accent hover:underline">{t('recap.title')}</Link>
              <Link href="/me/challenges" className="font-medium text-color_accent hover:underline">{t('mych.title')}</Link>
              <Link href="/me/time" className="font-medium text-color_accent hover:underline">{t('time.title')}</Link>
              <Link href="/friends" className="font-medium text-color_accent hover:underline">{t('friends.title')}</Link>
            </p>
          </header>

          <div className="space-y-8">
            {/* Level, XP, streak and badges: guests too (spec B4). */}
            <ProgressPanel />
            <BadgesPanel />

          {!isAuthenticated ? (
            <div className="rounded-lg border border-border_detail bg-color_sec p-8 text-center">
              <h2 className="text-xl font-semibold text-color_text">{t('gamif.signInTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-color_text_sec">{t('gamif.signInText')}</p>
              <a
                href={`/auth/sign-in?callbackUrl=${encodeURIComponent('/gamification')}`}
                className="mt-4 inline-block rounded-md bg-color_accent px-4 py-2 text-sm font-medium text-white dark:text-background transition-colors hover:opacity-90"
              >
                {t('nav.signIn')}
              </a>
            </div>
          ) : (
            <div className="space-y-8">
              {loadError && (
                <p className="rounded-md border border-border_detail bg-color_sec px-4 py-3 text-sm text-color_error">
                  {t('gamif.error')}
                </p>
              )}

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
                <Link href="/friends" className="mt-4 inline-block rounded-lg bg-color_reverse px-4 py-2 text-sm font-semibold text-color_main hover:opacity-90">
                  {t('friends.title')}
                </Link>
              </section>
            </div>
          )}
          </div>
        </div>
      </div>
    </>
  );
}
