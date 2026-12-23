'use client';

/**
 * T1 · `/friends/[id]/story/[chapter]`: the reading sheet. Arc and chapter,
 * Chip's lines in a speech bubble, the closing line, then today's game and
 * "Để sau". A closed chapter shows its title and the journey stage that opens it (J4).
 */

import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/src/context/languageContext';
import type { ChapterRead } from '@/src/lib/story/server';
import { ChipAvatar } from '@/src/components/story/chip-avatar';
import { getJson, groupHref, storyHref } from '@/src/components/story/use-story';
import { useStopName } from '@/src/components/universe/stage-name';
import { STAGE_COUNT } from '@/src/lib/journey/stages';
import { StoryNotice, wrap } from '../story-shared';
import { playPath } from '@/src/data/own-game-paths';

export function ChapterView({ groupId, chapter }: { groupId: string; chapter: string }) {
    const { t, locale } = useLanguage();
    const stageName = useStopName();
    const { status } = useSession();
    const [data, setData] = useState<ChapterRead | null>(null);
    const [failed, setFailed] = useState<{ status: number; code?: string } | null>(null);

    useEffect(() => {
        if (status !== 'authenticated') return;
        let live = true;
        setData(null);
        setFailed(null);
        void fetch(`/api/story/${groupId}/chapters/${encodeURIComponent(chapter)}`, { credentials: 'same-origin', cache: 'no-store' })
            .then(async (r) => {
                const body = await r.json().catch(() => ({}));
                if (!live) return;
                if (r.ok) setData(body as ChapterRead);
                else setFailed({ status: r.status, code: body?.code });
            })
            .catch(() => live && setFailed({ status: 0 }));
        return () => {
            live = false;
        };
    }, [status, groupId, chapter]);

    const here = `${storyHref(groupId)}/${encodeURIComponent(chapter)}`;
    if (status === 'loading') return null;
    if (status !== 'authenticated' || failed?.status === 401) return <StoryNotice text="story.signIn" next={here} signIn />;
    if (failed?.code === 'story.no_chapter' || failed?.status === 400) return <StoryNotice text="story.noChapter" next={storyHref(groupId)} />;
    if (failed) return <StoryNotice text="story.notMember" next="/friends" />;
    if (!data) return <div className={wrap} aria-busy="true" />;

    const vi = locale === 'vi';
    const back = groupHref(groupId, data.kind);

    return (
        <div className={wrap}>
            <Link href={storyHref(groupId)} className="inline-flex min-h-6 items-center text-sm text-color_text_sec hover:text-color_text">
                ← {t('story.all')} · {data.name}
            </Link>

            <article className="mt-3 rounded-3xl border border-border_detail bg-color_sec p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">{vi ? data.arc : data.arcEn}</p>
                <h1 className="mt-1 text-2xl font-bold text-color_text">
                    {t('story.chapter', { n: data.unlockStage })}: {vi ? data.title : data.titleEn}
                </h1>

                {data.unlocked && data.lines ? (
                    <>
                        {!vi ? (
                            <div className="mt-3 rounded-xl bg-color_hover p-3 text-sm text-color_text">
                                <p>{data.summaryEn}</p>
                                <p className="mt-1 text-xs text-color_text_sec">{t('story.viOnly')}</p>
                            </div>
                        ) : null}
                        <div className="mt-4 flex items-start gap-3">
                            <ChipAvatar size={48} label={t('story.chipAlt')} />
                            <div className="min-w-0 flex-1 space-y-3 rounded-2xl rounded-tl-sm bg-color_hover p-4 text-base leading-relaxed text-color_text" lang="vi">
                                {data.lines.map((line, i) => (
                                    <p key={i}>{line}</p>
                                ))}
                            </div>
                        </div>
                        <p className="mt-4 text-base font-medium text-color_text" lang="vi">
                            {data.closing}
                        </p>
                        <Link
                            href={data.todayGame ? `${playPath(data.todayGame.id)}` : '/daily'}
                            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-blue-600 px-5 text-base font-semibold text-white hover:bg-blue-700"
                        >
                            <span aria-hidden="true">▶</span>
                            <span className="truncate">{t('story.playToday')}{data.todayGame ? ` · ${data.todayGame.title}` : ''}</span>
                        </Link>
                        <Link href={back} className="mx-auto mt-2 flex min-h-11 w-fit items-center px-4 text-sm text-color_text_sec hover:text-color_text">
                            {t('story.later')}
                        </Link>
                    </>
                ) : (
                    <div className="mt-4 flex items-start gap-3">
                        <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-color_hover text-xl" aria-hidden="true">
                            🔒
                        </span>
                        <div className="min-w-0">
                            <p className="text-color_text">{t('j4.story.lockedText', { n: data.unlockStage, name: stageName(data.unlockStage) })}</p>
                            <p className="mt-1 text-sm text-color_text_sec">{t('j4.story.progress', { done: data.done, all: STAGE_COUNT })}</p>
                            <Link
                                href="/daily"
                                className="mt-4 inline-flex min-h-11 items-center rounded-full bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700"
                            >
                                {t('story.playToday')}
                            </Link>
                        </div>
                    </div>
                )}
            </article>

            <nav className="mt-4 flex items-center justify-between gap-3 text-sm" aria-label={t('story.all')}>
                {data.prev ? (
                    <Link href={storyHref(groupId, data.prev)} prefetch={false} className="inline-flex min-h-11 items-center text-color_text_sec hover:text-color_text">
                        ← {t('story.prev')}
                    </Link>
                ) : (
                    <span />
                )}
                {data.next ? (
                    <Link href={storyHref(groupId, data.next)} prefetch={false} className="inline-flex min-h-11 items-center text-color_text_sec hover:text-color_text">
                        {t('story.next')} →
                    </Link>
                ) : null}
            </nav>
            <p className="mt-2 text-xs text-color_text_sec">{t('story.optional')}</p>
        </div>
    );
}
