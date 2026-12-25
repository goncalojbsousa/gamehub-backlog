'use client';

/**
 * A2 · "Hẹn giờ thiên văn" on /events: the appointments announced (the days and hours left, Vietnam time),
 * then the ones further off (date only). Real events worked out ahead, never drawn by lot; nothing
 * to pay, nothing to win but a badge (docs/nghiep-vu/23, mục 18).
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { needsEyeCare } from '@/src/lib/astro/eclipses';
import type { AstroEvent } from '@/src/lib/astro/events';
import { Countdown, useNow, vnDayText, weekText, whenText } from './countdown';
import { EVENT_ICON, eventTitle } from './labels';

export type CalendarEvent = AstroEvent & { announced: boolean };

const DAY = 86_400_000;

export function AstroCalendar({ events }: { events: CalendarEvent[] }) {
    const { t, locale } = useLanguage();
    const now = useNow();
    // Until the device clock is read, the split the server made (the page is rebuilt every 10 minutes).
    const live = events.filter((e) => (now === null ? true : now <= Date.parse(e.at) + DAY));
    const isSoon = (e: CalendarEvent) => (now === null ? e.announced : Date.parse(e.announceAt) <= now);
    const shownSoon = live.filter(isSoon);
    const later = live.filter((e) => !isSoon(e));
    return (
        <section id="astro" aria-labelledby="astro-title" className="container mx-auto max-w-5xl scroll-mt-24 px-4 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                    <h2 id="astro-title" className="text-2xl font-extrabold text-color_text">
                        <span aria-hidden>🔭 </span>
                        {t('astro.title')}
                    </h2>
                    <p className="mt-1 max-w-2xl text-sm text-color_text_sec">{t('astro.lead')}</p>
                </div>
            </div>
            <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {shownSoon.map((e) => (
                    <li key={e.id}>
                        <Link
                            href={`/events/sky/${e.id}`}
                            className={`flex h-full flex-col gap-1 rounded-xl border p-4 hover:bg-color_hover ${e.big ? 'border-amber-400/70 bg-amber-500/5' : 'border-border_detail bg-color_sec'}`}
                        >
                            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-color_text_sec">
                                <span aria-hidden className="text-lg">{EVENT_ICON[e.kind] ?? '✨'}</span>
                                {e.big ? <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] text-stone-900">{t('astro.big')}</span> : null}
                                {e.kind === 'parade' ? <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[11px] text-white">{t('astro.challengeChip')}</span> : null}
                            </span>
                            <span className="text-lg font-bold leading-tight text-color_text">{eventTitle(t, e)}</span>
                            <span className="text-sm text-color_text_sec">{t('astro.vnTime', { time: whenText(e, locale) })}</span>
                            {needsEyeCare(e) ? <span className="text-sm text-color_text">{t('astro.eyes.short')}</span> : null}
                            <span className="mt-auto pt-2 text-2xl font-extrabold text-color_text">
                                {e.week ? null : <Countdown at={e.at} />}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            {later.length ? (
                <details className="mt-4 rounded-xl border border-border_detail bg-color_sec p-4">
                    <summary className="min-h-11 cursor-pointer content-center font-semibold text-color_text">{t('astro.later', { n: later.length })}</summary>
                    <ul className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                        {later.map((e) => (
                            <li key={e.id}>
                                <Link href={`/events/sky/${e.id}`} className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-color_text hover:bg-color_hover">
                                    <span aria-hidden>{EVENT_ICON[e.kind] ?? '✨'}</span>
                                    <span className="min-w-0 flex-1 truncate">{eventTitle(t, e)}</span>
                                    <span className="flex-none tabular-nums text-color_text_sec">{weekText(e, locale) ?? vnDayText(e.at, locale)}</span>
                                </Link>
                                {needsEyeCare(e) ? <p className="px-1 pb-2 text-xs text-color_text_sec">{t('astro.eyes.short')}</p> : null}
                            </li>
                        ))}
                    </ul>
                </details>
            ) : null}
            <p className="mt-3 text-xs text-color_text_sec">{t('astro.rules')}</p>
        </section>
    );
}
