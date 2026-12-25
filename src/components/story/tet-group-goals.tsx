'use client';

/**
 * T2 · For /events/lunar-new-year-2027: one Tết goal card per group of the
 * player. Signed out or in no group: one line saying the event works as usual
 * (the personal badge does not need a group).
 *
 *   {slug === 'lunar-new-year-2027' ? <TetGroupGoals /> : null}
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { TetGroupGoal } from '@/src/lib/story/server';
import { TetGoalCard } from './tet-goal-card';
import { getJson, storyHref } from './use-story';

export function TetGroupGoals() {
    const { t } = useLanguage();
    const { status } = useSession();
    const [groups, setGroups] = useState<TetGroupGoal[] | null | undefined>(undefined);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        void getJson<{ groups: TetGroupGoal[] }>('/api/story/lunar-new-year').then((r) => live && setGroups(r.data?.groups ?? null));
        return () => {
            live = false;
        };
    }, [status]);

    if (status === 'loading' || (status === 'authenticated' && groups === undefined)) return null;
    if (!groups || groups.length === 0) {
        return <p className="mt-4 text-sm text-color_text_sec">{t('story.tet.noGroup')}</p>;
    }
    return (
        <div className="mt-4 space-y-3">
            {groups.map((g) => (
                <div key={g.groupId}>
                    <TetGoalCard view={g.view} groupName={g.name} />
                    <Link href={storyHref(g.groupId)} prefetch={false} className="mt-1 inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                        {t('story.tet.open')} →
                    </Link>
                </div>
            ))}
        </div>
    );
}
