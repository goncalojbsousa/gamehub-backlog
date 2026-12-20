'use client';

import { useLanguage } from '@/src/context/languageContext';
import { findSeasonalEvent } from '@/src/lib/events/seasonal';
import type { PublicSponsor } from '@/src/lib/sponsors/rules';
import { EventSponsors } from '@/src/components/events/event-sponsors';

/** Doc 36 · /events: the sponsors of each event, by event name, after everything else on the page. */
export function HubSponsors({ byEvent }: { byEvent: Record<string, PublicSponsor[]> }) {
    const { t } = useLanguage();
    const groups = Object.entries(byEvent).map(([slug, sponsors]) => {
        const seasonal = findSeasonalEvent(slug);
        // The only other event is the love-season page, "Đêm Giáng Sinh" (/events/christmas-season).
        return { label: seasonal ? t(seasonal.copy.title) : t('love.title'), sponsors };
    });
    if (!groups.some((g) => g.sponsors.length)) return null;
    return (
        <div className="container mx-auto mt-10 max-w-5xl px-4 lg:px-8">
            <EventSponsors groups={groups} />
        </div>
    );
}
