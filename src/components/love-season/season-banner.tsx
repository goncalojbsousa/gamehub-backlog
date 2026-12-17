'use client';

/**
 * "Mùa Yêu Thương" · the event strip on the home page and on /events, from the announcement (18/12)
 * to the last day (10/01). One line and one button; the page itself has the rest. `initialDay` is
 * the Vietnam day the page was built for, so the strip is in the server HTML.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import { useToday } from '@/src/components/season/use-season';
import { SEASON_PATH, CHAPTERS, bannerVisible } from '@/src/lib/love-season/campaign';
import { TITLE } from './labels';

export function SeasonBanner({ initialDay, className = '' }: { initialDay?: string; className?: string }) {
    const { t } = useLanguage();
    const today = useToday() ?? initialDay ?? null;
    if (!today || !bannerVisible(today)) return null;
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    return (
        <Link
            href={SEASON_PATH}
            className={`group flex min-h-14 items-center gap-3 rounded-xl bg-gradient-to-r from-[#1e1b4b] via-[#3b2a6b] to-[#7c2d12] px-4 py-3 text-white shadow-md hover:opacity-95 ${className}`}
        >
            <span aria-hidden className="text-2xl">⭐</span>
            <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{t('love.title')}</span>
                <span className="line-clamp-2 block text-sm leading-snug text-amber-50">
                    {chapter ? `${t('love.chapter', { n: chapter.n })} · ${t(TITLE[chapter.key])}` : t('love.banner.before')}
                </span>
            </span>
            <span className="inline-flex min-h-11 flex-none items-center rounded-lg bg-amber-300 px-3 text-sm font-semibold text-stone-900 group-hover:opacity-90">
                {t('love.banner.open')} ›
            </span>
        </Link>
    );
}
