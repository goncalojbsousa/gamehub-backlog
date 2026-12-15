'use client';

/**
 * C5 · Home banner for Giáng Sinh 2026: shown from a week before the event
 * until its last day, computed on the device (Vietnam day), no request.
 */

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { vnDay } from '@/src/lib/player/ids';
import { CHRISTMAS_2026, bannerVisible, daysUntilStart, eventDays, eventPhase } from '@/src/lib/events/christmas2026';

export function EventBanner() {
    const { t } = useLanguage();
    // The day is read after mount so the server render and the first client
    // render agree (no hydration mismatch around midnight).
    const [today, setToday] = useState<string | null>(null);
    useEffect(() => setToday(vnDay()), []);
    if (!today || !bannerVisible(today)) return null;

    const live = eventPhase(today) === 'live';
    const text = live
        ? t('event.banner.live', { day: eventDays().indexOf(today) + 1, total: eventDays().length })
        : t('event.banner.upcoming', { n: daysUntilStart(today) });

    return (
        <Link
            href={`/events/${CHRISTMAS_2026.slug}`}
            className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-emerald-700/40 bg-gradient-to-r from-emerald-800 to-red-800 px-4 py-3 text-white shadow-sm hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
            <span className="flex items-center gap-3">
                <span className="text-2xl" aria-hidden="true">
                    🎄
                </span>
                <span className="font-semibold">{text}</span>
            </span>
            <span className="shrink-0 rounded-md bg-white/15 px-3 py-1 text-sm font-semibold">{t('event.banner.cta')}</span>
        </Link>
    );
}
