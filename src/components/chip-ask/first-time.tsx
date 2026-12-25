'use client';

/**
 * One line on the result card after the first round of a kind of game the player had never finished
 * (docs/nghiep-vu/75-sua-tram-9kship.md §8.1). Loaded with the card, so never during a round, and it
 * asks the server only after this device's first round of this game.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { readGameStat } from '@/src/lib/player/record';
import { isFirstOfCategory } from '@/src/lib/chip/firsts';
import type { TranslationKey } from '@/src/constants/translations';
import { useChipAskCopy } from './copy';
import { fetchLogbook } from './use-firsts';

export function FirstTime({ gameSlug, category }: { gameSlug: string; category: string }) {
    const c = useChipAskCopy();
    const { t } = useLanguage();
    const identity = useOptionalPlayer()?.identity ?? null;
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (!identity || identity.ephemeral) return;
        let live = true;
        void (async () => {
            const stat = await readGameStat(identity.playerId, gameSlug).catch(() => null);
            if (stat?.rounds !== 1) return;
            const book = await fetchLogbook(identity);
            if (live && book && isFirstOfCategory(book.firsts, category, gameSlug)) setShow(true);
        })();
        return () => {
            live = false;
        };
    }, [identity, gameSlug, category]);

    if (!show) return null;
    return (
        <p data-testid="first-time" className="mt-3 flex items-center gap-2 text-sm font-medium text-color_text">
            {/* eslint-disable-next-line @next/next/no-img-element -- a 24 px SVG */}
            <img src="/brand/chip-items/shelf-logbook-icon.svg" alt="" width={24} height={24} decoding="async" className="h-6 w-6 shrink-0" />
            {c.log.game.replace('{name}', t(`play.category.${category}` as TranslationKey))}
        </p>
    );
}
