'use client';

/**
 * C5 · Home banner for the current seasonal event: shown from a week before it
 * until its last day, computed on the device (Vietnam day), no request.
 */

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { vnDay } from '@/src/lib/player/ids';
import { bannerEvent, daysUntilStart, eventDays, eventPhase } from '@/src/lib/events/seasonal';

export function EventBanner() {
    const { t } = useLanguage();
    // The day is read after mount so the server render and the first client
    // render agree (no hydration mismatch around midnight).
    const [today, setToday] = useState<string | null>(null);
    useEffect(() => setToday(vnDay()), []);
    const event = today ? bannerEvent(today) : null;
    if (!today || !event) return null;

    const live = eventPhase(today, event) === 'live';
    const days = eventDays(event);
    const text = live
        ? t(event.copy.bannerLive, { day: days.indexOf(today) + 1, total: days.length })
        : t(event.copy.bannerUpcoming, { n: daysUntilStart(today, event) });

    return (
        <Link
            href={`/events/${event.slug}`}
            className={`mb-6 flex items-center justify-between gap-3 sm:gap-4 rounded-lg border px-4 py-3 text-white shadow-sm hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${event.theme.banner}`}
        >
            <span className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                    {event.emoji}
                </span>
                <span className="text-sm font-semibold sm:text-base">{text}</span>
            </span>
            <span className="hidden shrink-0 rounded-md bg-white/15 px-3 py-1 text-sm font-semibold sm:inline">{t('event.banner.cta')}</span>
        </Link>
    );
}
