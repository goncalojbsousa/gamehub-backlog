'use client';

/**
 * "Thành tựu theo game" on /gamification (docs/nghiep-vu/154-thanh-tuu-tung-game.md §7.4), loaded after the page.
 * A player with none yet gets one line and one way into a game, never a row of zeros.
 */
import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { GameCover } from '@/src/components/play/game-cover';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { playPath } from '@/src/data/play-path';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { earnedIn, type AchievementBook } from '@/src/lib/achievements/book';
import { openBook } from '@/src/lib/achievements/device';
import type { AchievementGame } from '@/src/lib/achievements/catalog';
import { MasterTag, Medal } from './medal';

const FIRST_GAME = 'g9k-2048';
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent';

export function GamesPanel({ games }: { games: readonly AchievementGame[] }) {
    const { t } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const playerId = identity?.playerId ?? null;
    const [book, setBook] = useState<AchievementBook | null>(null);
    useEffect(() => {
        if (!identity) return;
        let on = true;
        void openBook(identity, (b) => on && setBook(b)).catch(() => on && setBook({}));
        return () => {
            on = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playerId]);

    const rows = games
        .map((game) => {
            const have = earnedIn(book ?? {}, game.id), got = game.set.filter((a) => have[a.id]);
            return { game, n: got.length, total: game.set.length, last: got.map((a) => have[a.id]).sort().at(-1) ?? '', next: game.set.find((a) => !have[a.id]) ?? null };
        })
        // The game last played well comes first; the ones still to try after.
        .sort((a, b) => b.last.localeCompare(a.last));
    const sum = rows.reduce((all, r) => all + r.n, 0), mastered = rows.filter((r) => !r.next).length;
    const first = games.find((g) => g.id === FIRST_GAME) ?? games[0];
    if (!first) return null;

    return (
        <section id="achievements" data-testid="achievement-games" aria-labelledby="achievements-title" className="min-h-48 scroll-mt-28 rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 id="achievements-title" className="text-xl font-bold text-color_text">{t('ach.byGame')}</h2>
            {book === null ? null : sum === 0 ? (
                <>
                    <p className="mt-1 text-sm text-color_text_sec">{t('ach.each', { total: first.set.length })}</p>
                    <div data-testid="achievement-invite" className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-color_accent/10 p-3">
                        <Medal tier="start" earned big />
                        <p className="min-w-0 flex-1 text-color_text">{t('ach.empty', { game: gameTitle(first, t) })}</p>
                        <Link href={playPath(first.id)} className={`inline-flex min-h-11 w-full items-center justify-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 sm:w-auto dark:text-background ${focus}`}>
                            <span aria-hidden>▶&nbsp;</span>
                            {t('play.nav')}
                        </Link>
                    </div>
                </>
            ) : (
                <>
                    <p className="mt-1 text-sm text-color_text_sec">
                        {mastered ? `${t('ach.masteredCount', { n: mastered })} · ` : ''}
                        {t('ach.earnedCount', { n: sum })}
                    </p>
                    <ul className="mt-3 grid grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))] gap-2.5">
                        {rows.map(({ game, n, total, next }) => (
                            <li key={game.id} data-game={game.id}>
                                <Link
                                    href={playPath(game.id)}
                                    className={`flex h-full min-h-[4.75rem] items-center gap-3 rounded-xl border p-2.5 ${focus} ${next ? 'border-border_detail bg-color_main hover:border-color_accent' : 'border-amber-300 bg-amber-50 hover:border-amber-500 dark:border-amber-500/40 dark:bg-amber-500/10'}`}
                                >
                                    <GameCover title={gameTitle(game, t)} src={cardImageUrl(game.image, 320)} width={112} height={112} loading="lazy" decoding="async" className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                                    <span className="min-w-0 flex-1">
                                        <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[0.9375rem] font-bold leading-snug text-color_text">
                                            {gameTitle(game, t)}
                                            {next ? null : <MasterTag text={t('ach.tier.master')} />}
                                        </span>
                                        <span className="mt-0.5 block text-sm leading-snug text-color_text_sec">
                                            {!n ? t('ach.toTry', { total }) : next ? t('ach.cardNext', { n, total, name: next.title }) : t('ach.count', { n, total })}
                                        </span>
                                        <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                                            <span className={`block h-full rounded-full ${next ? 'bg-amber-500' : 'bg-amber-700'}`} style={{ width: `${(n / total) * 100}%` }} />
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
