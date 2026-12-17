'use client';

/**
 * S5 · N1 "Mới ra mắt · Tiến sĩ xác nhận": the newest expert-verified games,
 * a row like every other. Nothing at all when no game is verified yet.
 */

import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { PlayComboGame } from '@/src/data/playcombo';
import { GameRail } from './game-rail';

export function VerifiedRail({ games }: { games: PlayComboGame[] }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    if (!games.length) return null;
    return (
        <div className="mb-6 rounded-xl border border-border_detail bg-color_sec p-4 shadow-lg sm:mb-8 sm:p-6">
            <GameRail gridOnLaptop
                id="expert-verified"
                title={t('s5.verifiedRow')}
                subtitle={t('s5.verifiedSub')}
                games={games}
                onOpen={(g, position) => void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: 'expert_verified', gameSlug: g.id, position } })}
            />
        </div>
    );
}
