'use client';

/** T2 · The group's Tết goal: n / 9 days, the 14-day grid and the reward. No counts of who played. */

import type { TetGoalView, FestivalDayState } from '@/src/lib/story/festival';
import { useLanguage } from '@/src/context/languageContext';
import { StoryLanterns } from './story-lanterns';

const CELL: Record<FestivalDayState, string> = {
    met: 'border-red-600 bg-red-600 text-white',
    missed: 'border-border_detail bg-color_main text-color_text_sec opacity-70',
    today: 'border-red-600 bg-color_main text-red-600 font-bold',
    future: 'border-transparent bg-color_hover text-color_text_sec',
};

export function TetGoalCard({ view, groupName, headingLevel = 2 }: { view: TetGoalView; groupName: string; headingLevel?: 2 | 3 }) {
    const { t, locale } = useLanguage();
    const H = headingLevel === 2 ? 'h2' : 'h3';
    const startText = new Date(`${view.start}T00:00:00Z`).toLocaleDateString(locale, { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' });

    let status: string;
    if (view.reached) status = t('story.tet.reached');
    else if (view.phase === 'upcoming') status = t('story.tet.upcoming', { date: startText });
    else if (view.phase === 'ended') status = t('story.tet.ended', { n: view.metDays });
    else status = view.todayMet ? t('story.tet.todayMet') : t('story.tet.todayNeed');

    return (
        <section className="rounded-2xl border border-border_detail bg-color_sec p-4">
            <div className="flex items-baseline justify-between gap-3">
                <H className="min-w-0 truncate text-base font-semibold text-color_text">{t('story.tet.title', { group: groupName })}</H>
                <span className="flex-none text-sm font-bold text-color_text">{t('story.tet.count', { n: view.metDays, goal: view.goal })}</span>
            </div>
            <p className="mt-1 text-xs text-color_text_sec">{t('story.tet.rule')}</p>
            <ol className="mt-3 grid grid-cols-7 gap-1.5" aria-label={t('story.tet.title', { group: groupName })}>
                {view.days.map((d) => (
                    <li
                        key={d.day}
                        className={`flex aspect-square min-h-9 items-center justify-center rounded-lg border-2 text-sm ${CELL[d.state]}`}
                        title={t('story.tet.day', { n: d.n, state: t(`story.tet.state.${d.state}`) })}
                    >
                        <span aria-hidden="true">{d.state === 'met' ? '✓' : d.n}</span>
                        <span className="sr-only">{t('story.tet.day', { n: d.n, state: t(`story.tet.state.${d.state}`) })}</span>
                    </li>
                ))}
            </ol>
            <p className={`mt-3 text-sm ${view.reached ? 'font-semibold text-red-700 dark:text-red-300' : 'text-color_text'}`} role="status">
                {status}
            </p>
            <div className="mt-3 flex items-center gap-3">
                <div className="relative h-16 w-16 flex-none overflow-hidden rounded-xl bg-gradient-to-br from-amber-300 via-orange-400 to-red-600">
                    {view.reached ? <StoryLanterns lit compact /> : <span aria-hidden="true" className="flex h-full items-center justify-center text-2xl">🏮</span>}
                </div>
                <p className="min-w-0 text-sm text-color_text_sec">
                    {view.reached ? <strong className="text-color_text">{t('story.tet.badge')}</strong> : t('story.tet.reward')}
                </p>
            </div>
        </section>
    );
}
