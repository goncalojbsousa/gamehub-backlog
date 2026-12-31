'use client';

/** The last XP the account earned, by day (signed in). The newest day shows; the rest of the twenty is one tap away. */

import { useMemo, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useArcadeGames } from '@/src/lib/arcadeClient';
import { ledgerDays, type LedgerRow } from '@/src/lib/player/ledger-days';

const EVENT_KEYS = {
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
} as const;

/** Rows shown before "Xem tất cả". */
const FIRST = 5;

export function LedgerPanel({ rows }: { rows: readonly LedgerRow[] }) {
    const { t, locale } = useLanguage();
    const [all, setAll] = useState(false);
    const games = useArcadeGames(rows.map((r) => r.playComboId).filter((id): id is string => Boolean(id)));
    const days = useMemo(() => ledgerDays(all ? rows : rows.slice(0, FIRST), new Date()), [rows, all]);
    const name = (day: { at: Date; ago: number }) =>
        day.ago < 2 ? new Intl.RelativeTimeFormat(locale, { numeric: 'auto' }).format(-day.ago, 'day') : day.at.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'numeric' });

    return (
        <section aria-labelledby="ledger-title" className="rounded-lg border border-border_detail bg-color_sec p-4 sm:p-6">
            <h2 id="ledger-title" className="text-lg font-semibold text-color_text">{t('gamif.ledger.title')}</h2>
            {rows.length === 0 ? <p className="mt-3 text-sm text-color_text_sec">{t('gamif.ledger.empty')}</p> : null}
            {days.map((day) => (
                <div key={day.key} className="mt-3">
                    <h3 className="text-sm font-semibold text-color_text_sec first-letter:uppercase">{name(day)}</h3>
                    <ul className="divide-y divide-border_detail">
                        {day.rows.map((row) => {
                            const game = row.playComboId ? games.get(row.playComboId) : undefined;
                            const key = EVENT_KEYS[row.eventType as keyof typeof EVENT_KEYS];
                            return (
                                <li key={row.id} className="flex items-center justify-between gap-4 py-2 text-sm">
                                    <span className="min-w-0 text-color_text">
                                        {key ? t(key) : 'XP'}
                                        {game ? <span className="text-color_text_sec"> · {game.title}</span> : null}
                                    </span>
                                    <span dir="ltr" className={`shrink-0 font-semibold tabular-nums ${row.xp < 0 ? 'text-color_text_sec' : 'text-color_success'}`}>{row.xp < 0 ? row.xp : `+${row.xp}`} XP</span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
            {rows.length > FIRST ? (
                <button type="button" aria-expanded={all} onClick={() => setAll(!all)} className="mt-3 flex min-h-11 w-full items-center justify-center rounded-lg border border-border_detail text-sm font-semibold text-color_text hover:bg-color_hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-color_accent">
                    {all ? t('gamif.showLess') : t('gamif.showAll', { n: rows.length })}
                </button>
            ) : null}
        </section>
    );
}
