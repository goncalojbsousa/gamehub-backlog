'use client';

/**
 * Tuần lễ Ba Vật Thể on /events: one line in the list of events (upcoming, on, ended), larger and
 * first from its announcement (04/01) to its last day (17/01).
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { THREE_BODY_WEEK, weekPhase, weekShown } from '@/src/lib/events/three-body-week';
import { useToday } from '@/src/components/season/use-season';
import { upcomingLabel } from '@/src/app/events/upcoming';

export function WeekCard({ initialDay }: { initialDay: string }) {
    const { t, locale } = useLanguage();
    const today = useToday() ?? initialDay;
    const phase = weekPhase(today);
    const big = weekShown(today);
    const chip = phase === 'live' ? t('event.phase.live') : phase === 'upcoming' ? upcomingLabel(today, THREE_BODY_WEEK.start, t, locale) : t('event.phase.ended');
    return (
        <section aria-labelledby="tb-week-card" className="container mx-auto max-w-5xl px-4 lg:px-8">
            <Link
                href="/events/tuan-le-ba-vat-the"
                className={`group grid items-center gap-4 overflow-hidden rounded-xl border bg-gradient-to-br from-indigo-950 via-slate-900 to-violet-900 p-4 text-white sm:grid-cols-[1fr_auto] ${big ? 'border-indigo-400 ring-2 ring-indigo-400/50 sm:p-6' : 'border-border_detail'} ${phase === 'ended' ? 'opacity-75' : ''}`}
            >
                <span className="min-w-0">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${phase === 'live' ? 'bg-red-600' : 'bg-white/15'}`}>{chip}</span>
                    <span id="tb-week-card" className={`mt-1.5 block font-bold ${big ? 'text-2xl' : 'text-lg sm:text-xl'}`}>
                        <span aria-hidden>{THREE_BODY_WEEK.emoji} </span>
                        {t('tb.week.title')}
                    </span>
                    <span className="block text-sm text-indigo-100">{t('tb.week.card')}</span>
                </span>
                <span className="inline-flex min-h-11 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-indigo-950 group-hover:opacity-90">
                    {t('events.open')}
                    <span aria-hidden className="ms-1">›</span>
                </span>
            </Link>
        </section>
    );
}
