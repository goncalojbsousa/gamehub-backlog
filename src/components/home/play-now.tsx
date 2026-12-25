'use client';

import { CaptionRail } from './caption-rail';
import { useLanguage } from '@/src/context/languageContext';
import type { PlayComboGame } from '@/src/data/playcombo';

/** Instant-play games shown where a slower source had nothing to offer. */
export function PlayNow({ games }: { games: PlayComboGame[] }) {
    const { t } = useLanguage();
    if (games.length === 0) return null;
    return (
        <div className="mb-10 rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:p-6">
            <CaptionRail gridOnLaptop id="play-now" title={t('home.shelf.quick')} subtitle={t('home.shelf.quickSub')} href="/games?shelf=quick" games={games} />
        </div>
    );
}
