'use client';

/**
 * S1 · N6: one line under the result card after a round: "Góp cho {nhóm}", the weekly bar
 * and how much XP the planet still needs to level up. Shows the group closest to its next
 * level (XP counts for every group, nobody has to choose). Loads after the round, never
 * during play; hidden without a group, without a connection or for a guest.
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import type { Contribution } from '@/src/lib/friends/planet';
import { GoalBar } from './planet-bits';

/** The round's XP reaches the server a moment after the card opens. */
const SYNC_DELAY_MS = 1200;

export function GroupContribution() {
    const { t, locale } = useLanguage();
    const [group, setGroup] = useState<Contribution | null>(null);
    const [shown, setShown] = useState(0);

    useEffect(() => {
        let live = true;
        const timer = window.setTimeout(() => {
            void fetch('/api/friends/contribution', { credentials: 'same-origin', cache: 'no-store' })
                .then((r) => (r.ok ? (r.json() as Promise<{ group: Contribution | null }>) : null))
                .then((data) => {
                    if (live && data?.group) setGroup(data.group);
                })
                .catch(() => undefined);
        }, SYNC_DELAY_MS);
        return () => {
            live = false;
            window.clearTimeout(timer);
        };
    }, []);

    // The bar runs up from empty once the numbers are in.
    useEffect(() => {
        if (!group) return;
        const id = window.requestAnimationFrame(() => setShown(group.xp));
        return () => window.cancelAnimationFrame(id);
    }, [group]);

    if (!group) return null;
    const href = `${group.kind === 'FAMILY' ? '/family' : '/friends'}/${group.groupId}`;
    return (
        <Link href={href} className="mt-3 block rounded-xl border border-border_detail bg-color_sec p-3 text-sm hover:bg-color_hover">
            <span className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 truncate font-semibold text-color_text">🪐 {t('s1.giveTitle', { group: group.name })}</span>
                <span className="flex-none text-xs text-color_text_sec">
                    {t('s1.weekXp', { xp: group.xp.toLocaleString(locale), goal: group.goal.toLocaleString(locale) })}
                </span>
            </span>
            <GoalBar xp={shown} goal={group.goal} label={t('s1.weekGoal')} className="mt-2" />
            <span className="mt-2 block text-xs text-color_text_sec">
                {group.reached
                    ? t('s1.giveDone', { group: group.name })
                    : group.capReached
                      ? t('s1.giveCap')
                      : t('s1.giveLeft', { xp: group.remaining.toLocaleString(locale), level: Math.min(99, group.level + 1) })}
            </span>
        </Link>
    );
}
