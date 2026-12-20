'use client';

/**
 * "Mùa Giáng Sinh" · the event strip on the home page and on /events, from the announcement (18/12)
 * to the last day (10/01). One line and one button; the page itself has the rest. `initialDay` is
 * the Vietnam day the page was built for, so the strip is in the server HTML.
 */

import Link from '@/src/components/locale-link';
import { useLanguage } from '@/src/context/languageContext';
import { useToday } from '@/src/components/season/use-season';
import { SEASON_PATH, CHAPTERS, bannerVisible } from '@/src/lib/love-season/campaign';
import { TITLE } from './labels';

export function SeasonBanner({ initialDay, className = '', big = false }: { initialDay?: string; className?: string; big?: boolean }) {
    const { t } = useLanguage();
    const today = useToday() ?? initialDay ?? null;
    if (!today || !bannerVisible(today)) return null;
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    return (
        <Link
            href={SEASON_PATH}
            className={`group flex items-center gap-3 rounded-xl ${big ? 'min-h-20 sm:px-6 sm:py-5' : 'min-h-14'} bg-gradient-to-r from-[#1e1b4b] via-[#3b2a6b] to-[#7c2d12] px-4 py-3 text-white shadow-md hover:opacity-95 ${className}`}
        >
            <span aria-hidden className="text-2xl">⭐</span>
            <span className="min-w-0 flex-1">
                <span className={`block truncate font-bold ${big ? 'text-lg sm:text-xl' : ''}`}>{t('love.title')}</span>
                <span className="line-clamp-2 block text-sm leading-snug text-amber-50">
                    {chapter ? `${t('love.chapter', { n: chapter.n })} · ${t(TITLE[chapter.key])}` : t('love.banner.before')}
                </span>
                {big ? <span className="mt-1 hidden text-sm leading-snug text-amber-100/90 sm:block">{t('love.tagline')}</span> : null}
            </span>
            <span className="inline-flex min-h-11 flex-none items-center rounded-lg bg-amber-300 px-3 text-sm font-semibold text-stone-900 group-hover:opacity-90">
                {t('love.banner.open')} ›
            </span>
        </Link>
    );
}

/**
 * The season as one button inside the season's game panel on the home page, so the page shows one
 * event block instead of a strip and a panel one above the other (owner, 18/12/2026).
 */
export function SeasonChip({ today, className = '' }: { today: string; className?: string }) {
    const { t } = useLanguage();
    if (!bannerVisible(today)) return null;
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    return (
        <Link
            href={SEASON_PATH}
            title={chapter ? `${t('love.chapter', { n: chapter.n })} · ${t(TITLE[chapter.key])}` : t('love.banner.before')}
            className={`inline-flex min-h-11 flex-none items-center gap-1.5 rounded-full border border-amber-300/70 bg-white/10 px-4 text-sm font-semibold text-amber-100 hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200 ${className}`}
        >
            <span aria-hidden>⭐</span>
            {t('love.title')}
            <span aria-hidden>›</span>
        </Link>
    );
}

/** On the "Giáng Sinh 2026" daily-game event page: this event is part of the season, linked back. */
export function SeasonParentLink({ className = '' }: { className?: string }) {
    const { t } = useLanguage();
    return (
        <Link href={SEASON_PATH} className={`flex min-h-11 items-center gap-2 rounded-xl border border-amber-400/60 bg-amber-400/10 px-4 py-2 text-sm font-semibold text-color_text hover:bg-amber-400/20 ${className}`}>
            <span aria-hidden>⭐</span>
            <span className="min-w-0 flex-1">{t('love.season.link')}</span>
            <span aria-hidden>›</span>
        </Link>
    );
}
