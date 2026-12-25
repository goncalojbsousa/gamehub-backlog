'use client';

/**
 * T1 · The story card on a group's page: the newest chapter the ship has
 * opened (J4: one chapter per journey stage) (with "Mới" until read) and, around Tết, the group's goal in one
 * line. Reading is optional; the card hides itself when there is nothing to
 * show or the request fails, so the group page never depends on it.
 *
 *   <StoryEntry groupId={board.id} />
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { ChipAvatar } from './chip-avatar';
import { storyHref, useStorySummary } from './use-story';
import { useStopName } from '@/src/components/universe/stage-name';
import { STAGE_COUNT } from '@/src/lib/journey/stages';

export function StoryEntry({ groupId }: { groupId: string }) {
    const { t, locale } = useLanguage();
    const stageName = useStopName();
    const data = useStorySummary(groupId);

    if (data === undefined) return <div className="mt-4 h-[124px] animate-pulse rounded-2xl bg-color_sec" aria-hidden="true" />;
    if (!data || !data.latest) return null;

    const c = data.latest;
    const vi = locale === 'vi';
    const next = data.chapters.find((x) => !x.unlocked);
    const tet = data.tet && data.tet.phase !== 'upcoming' ? data.tet : null;

    return (
        <section aria-labelledby={`story-${groupId}`} className="mt-4 rounded-2xl border border-border_detail bg-color_sec p-4">
            <Link href={storyHref(groupId, c.n)} prefetch={false} className="group flex items-start gap-3">
                <ChipAvatar size={44} />
                <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold uppercase tracking-wide text-violet-600 dark:text-violet-300">{vi ? c.arc : c.arcEn}</span>
                    <span id={`story-${groupId}`} className="mt-0.5 flex items-center gap-2">
                        <span className="line-clamp-2 text-base font-bold text-color_text group-hover:underline">
                            {t('story.chapter', { n: c.stage })}: {vi ? c.title : c.titleEn}
                        </span>
                        {data.unread ? <span className="flex-none rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">{t('story.new')}</span> : null}
                    </span>
                    <span className="mt-0.5 block text-sm text-color_text_sec">
                        {next ? `${t('story.chapter', { n: next.stage })} · ${t('j4.story.locked', { n: next.stage, name: stageName(next.stage) })}` : t('j4.story.progress', { done: data.done, all: STAGE_COUNT })}
                    </span>
                </span>
            </Link>

            {tet ? (
                <div className="mt-3">
                    <div className="flex justify-between text-xs text-color_text_sec">
                        <span>{tet.reached ? t('story.tet.reached') : t('story.tet.short', { n: tet.metDays, goal: tet.goal })}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-color_hover" aria-hidden="true">
                        <div className="h-full rounded-full bg-red-600" style={{ width: `${Math.min(100, Math.round((tet.metDays / tet.goal) * 100))}%` }} />
                    </div>
                </div>
            ) : null}

            <div className="mt-3 flex items-center gap-3">
                <Link
                    href={storyHref(groupId, c.n)}
                    prefetch={false}
                    className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
                >
                    {t('story.readNow')}
                </Link>
                <Link href={storyHref(groupId)} prefetch={false} className="flex min-h-11 items-center px-2 text-sm font-medium text-color_text_sec hover:text-color_text">
                    {t('story.all')}
                </Link>
            </div>
        </section>
    );
}
