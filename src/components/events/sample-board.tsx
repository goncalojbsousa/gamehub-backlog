'use client';

/**
 * S13 · The event board for a player with no group board yet (a guest, or an
 * account with no friend group): a sample board marked "Mẫu", with the
 * player's own points placed in it, and a game to play now. The other rows are
 * made up ("Người chơi A"…): no real player's name or score reaches a guest.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import type { EventData } from './use-event';
import { playPath } from '@/src/data/own-game-paths';

/** Made-up rows: points per the event rules (+100 a day done, +10 a round up to +50). */
export const SAMPLE_ROWS: ReadonlyArray<{ name: string; points: number; daysDone: number }> = [
    { name: 'A', points: 1240, daysDone: 9 },
    { name: 'B', points: 1050, daysDone: 8 },
    { name: 'C', points: 780, daysDone: 6 },
    { name: 'D', points: 430, daysDone: 3 },
];

/** The sample rows with the player's own line where its points put it. */
export function sampleBoard(mine: { points: number; daysDone: number }) {
    const rows: Array<{ name: string | null; points: number; daysDone: number }> = SAMPLE_ROWS.map((r) => ({ ...r }));
    const at = rows.findIndex((r) => mine.points > r.points);
    rows.splice(at < 0 ? rows.length : at, 0, { name: null, ...mine });
    return rows;
}

export function SampleBoard({ data, slug }: { data: EventData; slug: string }) {
    const { t } = useLanguage();
    const rows = sampleBoard({ points: data.score?.points ?? 0, daysDone: data.score?.daysDone ?? 0 });
    const play = data.phase === 'live' && data.todayChallenge ? `${playPath(data.todayChallenge.gameSlug)}` : '/play';
    const signIn = `/auth/sign-in?callbackUrl=${encodeURIComponent(`/events/${slug}`)}`;
    return (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-border_detail bg-color_sec p-4">
                <div className="flex items-center justify-between gap-3">
                    <h3 className="font-semibold text-color_text">{t('s13.board.sampleTitle')}</h3>
                    <span className="rounded-full border border-dashed border-color_text_sec px-2 py-0.5 text-[11px] font-semibold uppercase text-color_text_sec">
                        {t('s13.sample')}
                    </span>
                </div>
                <ol className="mt-2 divide-y divide-border_detail">
                    {rows.map((row, i) => (
                        <li key={row.name ?? 'me'} className={`flex items-center justify-between gap-3 py-2 text-sm ${row.name === null ? 'font-semibold' : ''}`}>
                            <span className="flex min-w-0 items-center gap-2">
                                <span className="w-5 text-end text-color_text_sec">{i + 1}</span>
                                <span className="truncate text-color_text">{row.name === null ? t('s13.board.you') : t('s13.board.player', { name: row.name })}</span>
                            </span>
                            <span className="shrink-0 text-color_text_sec">
                                {t('event.points', { n: row.points })} · {row.daysDone}/{data.days.length}
                            </span>
                        </li>
                    ))}
                </ol>
                <p className="mt-2 text-xs text-color_text_sec">{t('s13.board.sampleNote')}</p>
            </div>
            <div className="rounded-lg border border-border_detail bg-color_sec p-4">
                <h3 className="font-semibold text-color_text">{t('s13.board.howTitle')}</h3>
                <p className="mt-1 text-sm text-color_text_sec">{t('s13.board.how')}</p>
                <Link
                    href={play}
                    className="mt-3 inline-flex min-h-11 items-center rounded-full bg-color_accent px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                >
                    ▶ {data.phase === 'live' && data.todayChallenge ? t('s13.board.playToday') : t('daily.meanwhile')}
                </Link>
                <p className="mt-3 text-xs text-color_text_sec">
                    {data.signedIn ? (
                        <Link href="/friends" className="font-medium text-color_accent hover:underline">
                            {t('event.boards.create')}
                        </Link>
                    ) : (
                        <Link href={signIn} className="font-medium text-color_accent hover:underline">
                            {t('event.boards.signIn')}
                        </Link>
                    )}
                </p>
            </div>
        </div>
    );
}
