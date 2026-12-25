'use client';

/**
 * S1 · N8: the streak of each of my groups on /daily. A day keeps the streak when half of
 * last week's players play; one day off a week. Members who played today get a green tick;
 * the others are simply listed, never in red, never blamed. Hidden for guests and players
 * without a group.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { StreakCard } from '@/src/lib/friends/planet';

export function GroupStreaks({ className = '' }: { className?: string }) {
    const { t } = useLanguage();
    const { status } = useSession();
    const [groups, setGroups] = useState<StreakCard[] | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        void fetch('/api/friends/streaks', { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? (r.json() as Promise<{ groups: StreakCard[] }>) : null))
            .then((data) => {
                if (live && data) setGroups(data.groups);
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [status]);

    if (!groups?.length) return null;
    return (
        <section aria-labelledby="g-streaks" className={className}>
            <h2 id="g-streaks" className="text-lg font-semibold text-color_text">{t('s1.dailyTitle')}</h2>
            <p className="mt-1 text-xs text-color_text_sec">{t('s1.streakRule')}</p>
            <ul className="mt-3 space-y-3">
                {groups.map((g) => (
                    <li key={g.groupId} className="rounded-lg border border-border_detail bg-color_sec p-4">
                        <div className="flex items-baseline justify-between gap-3">
                            <Link href={`${g.kind === 'FAMILY' ? '/family' : '/friends'}/${g.groupId}`} className="min-w-0 truncate font-semibold text-color_text hover:underline">
                                {g.name}
                            </Link>
                            <span className="flex-none font-bold text-color_text">🔥 {t('s1.streakDays', { n: g.streak.days })}</span>
                        </div>
                        <p className="mt-1 text-sm text-color_text">
                            {g.streak.keptToday ? t('s1.streakKept') : t('s1.streakToday', { played: g.streak.playedToday, need: g.streak.need })}
                            <span className="text-color_text_sec"> · {g.streak.restUsed ? t('s1.restUsed') : t('s1.restFree')}</span>
                        </p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                            {g.whoPlayed.map((m, i) => (
                                <li
                                    key={`${m.nickname}-${i}`}
                                    className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs ${
                                        m.played ? 'border-emerald-500/50 bg-emerald-500/10 text-color_text' : 'border-border_detail text-color_text_sec'
                                    }`}
                                >
                                    {m.played ? (
                                        <span aria-label={t('s1.playedToday')} className="text-emerald-600 dark:text-emerald-400">✓</span>
                                    ) : null}
                                    {m.nickname}
                                    {m.me ? ` (${t('friends.you')})` : ''}
                                </li>
                            ))}
                        </ul>
                    </li>
                ))}
            </ul>
        </section>
    );
}
