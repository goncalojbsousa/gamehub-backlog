'use client';

/**
 * "Bốn tín hiệu" on a group page (members only): the small diagram with the group's words, the
 * chapter running now with the group's number, and the way to the campaign page. Shown from the
 * announcement to a week after the end (so the last word and the dish stay visible a little).
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { useToday } from '@/src/components/season/use-season';
import { CAMPAIGN_ANNOUNCE, CAMPAIGN_PATH, SIGNAL_DECOR, addDays, CAMPAIGN_END, CHAPTERS, allFour, letterCount, type Chapter } from '@/src/lib/four-signals/campaign';
import { SignalDiagram } from './signal-diagram';
import { useFourSignals } from './use-campaign';

const TITLE: Record<Chapter['key'], TranslationKey> = { survival: 'signals.ch1.title', expansion: 'signals.ch2.title', doubt: 'signals.ch3.title', boom: 'signals.ch4.title' };

export function FourSignalsGroupCard({ groupId }: { groupId: string }) {
    const today = useToday();
    if (!today || today < CAMPAIGN_ANNOUNCE || today > addDays(CAMPAIGN_END, 7)) return null;
    return <Card groupId={groupId} today={today} />;
}

function Card({ groupId, today }: { groupId: string; today: string }) {
    const { t } = useLanguage();
    const { view } = useFourSignals(groupId);
    const ship = view?.groups.find((g) => g.groupId === groupId) ?? null;
    const letters = ship?.decoded ?? [false, false, false, false];
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    let line: string | null = null;
    if (ship && chapter?.n === 1) line = t('signals.fire', { n: ship.fire.sparks, target: ship.fire.target });
    if (ship && chapter?.n === 2) line = t('signals.steps', { n: ship.expansion.steps, need: ship.expansion.need });
    if (ship && chapter?.n === 3) line = t('signals.days', { n: ship.quiz.days, need: ship.quiz.need });
    if (ship && chapter?.n === 4) line = ship.orbit === null ? t('signals.ch4.preparing') : t('signals.orbitHolders', { n: ship.orbit });
    return (
        <section aria-labelledby="sig-group" className="rounded-2xl border border-indigo-400/50 bg-indigo-500/5 p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="sig-group" className="text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                    <span aria-hidden>📡 </span>
                    {t('signals.title')} · {t('signals.letters', { n: letterCount(letters) })}
                </h2>
                <Link href={CAMPAIGN_PATH} className="inline-flex min-h-11 items-center text-sm font-medium text-color_accent hover:underline">
                    {t('signals.group.open')} ›
                </Link>
            </div>
            <div className="mt-2 rounded-xl bg-[#0b1026] p-2">
                <SignalDiagram letters={letters} label={t('signals.diagram')} lockedText={t('signals.locked')} compact />
            </div>
            {chapter ? (
                <p className="mt-2 text-sm text-color_text">
                    <span className="font-semibold">
                        {t('signals.chapter', { n: chapter.n })} · {t(TITLE[chapter.key])}
                    </span>
                    {line ? <span className="block text-color_text_sec">{line}</span> : null}
                </p>
            ) : !view ? null : (
                <p className="mt-2 text-sm text-color_text_sec">{today < CHAPTERS[0].start ? t('signals.banner.before') : null}</p>
            )}
            {allFour(letters) ? (
                <p className="mt-2 inline-flex rounded-full border border-amber-400/60 px-3 py-1 text-xs text-color_text">
                    {SIGNAL_DECOR.icon} {t('signals.decor')}
                </p>
            ) : null}
        </section>
    );
}
