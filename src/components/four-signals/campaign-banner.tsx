'use client';

/**
 * "Bốn tín hiệu" · the campaign strip on the home page and on /events, from the announcement
 * (18/12) to the last day (17/01). One line and one button: the page itself has the rest.
 * `initialDay` is the Vietnam day the page was built for, so the strip is in the server HTML.
 */

import Link from 'next/link';
import { useLanguage } from '@/src/context/languageContext';
import type { TranslationKey } from '@/src/constants/translations';
import { useToday } from '@/src/components/season/use-season';
import { CAMPAIGN_PATH, CHAPTERS, bannerVisible, type Chapter } from '@/src/lib/four-signals/campaign';

const TITLE: Record<Chapter['key'], TranslationKey> = { survival: 'signals.ch1.title', expansion: 'signals.ch2.title', doubt: 'signals.ch3.title', boom: 'signals.ch4.title' };

export function CampaignBanner({ initialDay, className = '' }: { initialDay?: string; className?: string }) {
    const { t } = useLanguage();
    const today = useToday() ?? initialDay ?? null;
    if (!today || !bannerVisible(today)) return null;
    const chapter = CHAPTERS.find((c) => c.start <= today && today <= c.end) ?? null;
    return (
        <Link
            href={CAMPAIGN_PATH}
            className={`group flex min-h-14 items-center gap-3 rounded-xl bg-gradient-to-r from-[#0b1026] via-[#1e1b4b] to-[#312e81] px-4 py-3 text-white shadow-md hover:opacity-95 ${className}`}
        >
            <span aria-hidden className="text-2xl">📡</span>
            <span className="min-w-0 flex-1">
                <span className="block truncate font-bold">{t('signals.title')}</span>
                <span className="line-clamp-2 block text-sm leading-snug text-indigo-100">
                    {chapter ? `${t('signals.chapter', { n: chapter.n })} · ${t(TITLE[chapter.key])}` : t('signals.banner.before')}
                </span>
            </span>
            <span className="inline-flex min-h-11 flex-none items-center rounded-lg bg-amber-300 px-3 text-sm font-semibold text-stone-900 group-hover:opacity-90">
                {t('signals.banner.open')} ›
            </span>
        </Link>
    );
}
