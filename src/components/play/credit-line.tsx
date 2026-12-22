'use client';

import { useLanguage } from '@/src/context/languageContext';
import { cardCredit } from '@/src/lib/catalog/card-credit';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * One small line under a game's name: "Studio X", "Game9K" or the publisher. Plain text:
 * studios have no public page yet. One line always (truncated), so it never changes a card's height.
 */
export function CreditLine({ game, className = '' }: { game: Pick<PlayComboGame, 'url' | 'studio'>; className?: string }) {
    const { t } = useLanguage();
    const credit = cardCredit(game);
    if (!credit) return null;
    return (
        <span data-testid="game-credit" title={credit.name} className={`block truncate text-xs leading-4 text-color_text_sec ${className}`}>
            {credit.kind === 'studio' ? t('card.studio', { name: credit.name }) : credit.name}
        </span>
    );
}
