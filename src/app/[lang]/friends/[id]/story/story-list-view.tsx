'use client';

/**
 * T1 · `/friends/[id]/story`: the chapters of Mùa 1 · Hệ Mặt Trời, one per journey
 * stage, opened when the group's ship reaches the stage (read / new / opens at stage N),
 * and around Tết the group's goal (J4).
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { StorySummary } from '@/src/lib/story/server';
import { STORY_ARC } from '@/src/data/story/chapters';
import { ChipAvatar } from '@/src/components/story/chip-avatar';
import { TetGoalCard } from '@/src/components/story/tet-goal-card';
import { getJson, groupHref, storyHref } from '@/src/components/story/use-story';
import { useStopName } from '@/src/components/universe/stage-name';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { StoryNotice, wrap } from './story-shared';

export function StoryListView({ groupId }: { groupId: string }) {
    const { t, locale } = useLanguage();
    const stageName = useStopName();
    const { status } = useSession();
    const [data, setData] = useState<StorySummary | null>(null);
    const [failed, setFailed] = useState<number | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        void getJson<StorySummary>(`/api/story/${groupId}`).then((r) => {
            if (!live) return;
            if (r.data) setData(r.data);
            else setFailed(r.status);
        });
        return () => {
            live = false;
        };
    }, [status, groupId]);

    const here = storyHref(groupId);
    if (status === 'loading') return null;
    if (status !== 'authenticated' || failed === 401) return <StoryNotice text="story.signIn" next={here} signIn />;
    if (failed !== null) return <StoryNotice text="story.notMember" next="/friends" />;
    if (!data) return <div className={wrap} aria-busy="true" />;

    const vi = locale === 'vi';
    const next = data.chapters.find((c) => !c.unlocked);

    return (
        <div className={wrap}>
            <Link href={groupHref(groupId, data.kind)} className="inline-flex min-h-6 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {data.name}
            </Link>
            <div className="mt-2 flex items-center gap-3">
                <ChipAvatar size={52} label={t('story.chipAlt')} />
                <div className="min-w-0">
                    <h1 className="text-2xl font-bold text-color_text sm:text-3xl">{t('story.title')}</h1>
                    <p className="text-sm text-color_text_sec">
                        {vi ? STORY_ARC.vi : STORY_ARC.en} · {t('j4.story.progress', { done: data.done, all: STAGE_COUNT })}
                    </p>
                </div>
            </div>
            <p className="mt-3 text-sm text-color_text_sec">{t('story.optional')}</p>

            {data.tet ? (
                <div className="mt-4">
                    <TetGoalCard view={data.tet} groupName={data.name} />
                </div>
            ) : null}

            <ol className="mt-4 space-y-2">
                {data.chapters.map((c) => {
                    const title = vi ? c.title : c.titleEn;
                    const arc = vi ? c.arc : c.arcEn;
                    if (!c.unlocked) {
                        return (
                            <li key={c.n} className="flex items-center gap-3 rounded-2xl border border-dashed border-border_detail p-3 opacity-70">
                                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-color_hover text-color_text_sec" aria-hidden="true">
                                    🔒
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-sm font-semibold text-color_text">
                                        {t('story.chapter', { n: c.stage })}: {title}
                                    </span>
                                    <span className="block text-xs text-color_text_sec">{t('j4.story.locked', { n: c.stage, name: stageName(c.stage) })}</span>
                                </span>
                            </li>
                        );
                    }
                    const fresh = !c.read;
                    return (
                        <li key={c.n}>
                            <Link
                                href={storyHref(groupId, c.n)}
                                prefetch={false}
                                className="flex min-h-14 items-center gap-3 rounded-2xl border border-border_detail bg-color_sec p-3 hover:border-blue-500"
                            >
                                <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-violet-600 font-bold text-white">{c.stage}</span>
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-xs text-color_text_sec">{arc}</span>
                                    <span className="block truncate text-sm font-semibold text-color_text">{title}</span>
                                </span>
                                {fresh ? (
                                    <span className="flex-none rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{t('story.new')}</span>
                                ) : (
                                    <span className="flex-none text-xs text-color_text_sec">{t('story.read')}</span>
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ol>

            <p className="mt-4 text-sm text-color_text_sec">{next ? t('j4.story.nextAt', { n: next.stage, name: stageName(next.stage) }) : t('j4.story.allOpen')}</p>
        </div>
    );
}
