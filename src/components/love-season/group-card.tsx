'use client';

/**
 * "Mùa Giáng Sinh" on a group page (members only): the three lamps of the group, the chapter
 * running now with the group's number, and the way to the event page. Shown from the announcement
 * to a week after the end, so the finished star stays visible a little.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useToday } from '@/src/components/season/use-season';
import { SEASON_ANNOUNCE, SEASON_END, SEASON_PATH, SEASON_DECOR, CHAPTERS, addDays, allDone, doneCount } from '@/src/lib/love-season/campaign';
import { SeasonDiagram } from './season-diagram';
import { useLoveSeason } from './use-campaign';
import { TITLE } from './labels';

export function LoveSeasonGroupCard({ groupId }: { groupId: string }) {
    const today = useToday();
    if (!today || today < SEASON_ANNOUNCE || today > addDays(SEASON_END, 7)) return null;
    return <Card groupId={groupId} today={today} />;
}

function Card({ groupId, today }: { groupId: string; today: string }) {
    const { t } = useLanguage();
    const { view } = useLoveSeason(groupId);
    const ship = view?.groups.find((g) => g.groupId === groupId) ?? null;
    const done = ship?.done ?? [false, false, false];
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    let line: string | null = null;
    if (ship && chapter?.n === 1) line = t('love.fire', { n: ship.fire.sparks, target: ship.fire.target });
    if (ship && chapter?.n === 2) line = t('love.steps', { n: ship.love.steps, need: ship.love.need });
    if (ship && chapter?.n === 3) line = t('love.days', { n: ship.quiz.days, need: ship.quiz.need });
    return (
        <section aria-labelledby="ls-group" className="rounded-2xl border border-amber-400/50 bg-amber-500/5 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="ls-group" className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    <span aria-hidden>⭐ </span>
                    {t('love.title')} · {t('love.count', { n: doneCount(done) })}
                </h2>
                <Link href={SEASON_PATH} className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                    {t('love.group.open')} ›
                </Link>
            </div>
            <div className="mt-2 rounded-xl bg-[#14112e] p-2">
                <SeasonDiagram done={done} names={CHAPTERS.map((c) => t(TITLE[c.key]))} label={t('love.diagram')} compact />
            </div>
            {chapter ? (
                <p className="mt-2 text-sm text-color_text">
                    <span className="font-semibold">
                        {t('love.chapter', { n: chapter.n })} · {t(TITLE[chapter.key])}
                    </span>
                    {line ? <span className="block text-color_text_sec">{line}</span> : null}
                </p>
            ) : today < CHAPTERS[0].start ? (
                <p className="mt-2 text-sm text-color_text_sec">{t('love.banner.before')}</p>
            ) : null}
            {allDone(done) ? (
                <p className="mt-2 inline-flex rounded-full border border-amber-400/60 px-3 py-1 text-xs text-color_text">
                    {SEASON_DECOR.icon} {t('love.decor')}
                </p>
            ) : null}
        </section>
    );
}
