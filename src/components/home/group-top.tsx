'use client';

/**
 * "Top 10 nhà mình" (docs/nghiep-vu/79-the-chip-va-top-10-nha-minh.md): what the player's family or
 * friend group played most this week. Loaded after the page and only for a signed-in player; nothing
 * at all for a guest, a player with no group, or a group with fewer than three games.
 */

import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import type { PlayComboGame } from '@/src/data/playcombo';
import { GameRail } from './game-rail';

interface Top {
    group: { name: string; family: boolean };
    games: PlayComboGame[];
}

export function GroupTop({ className = '' }: { className?: string }) {
    const { t } = useLanguage();
    const player = useOptionalPlayer();
    const [top, setTop] = useState<Top | null>(null);

    useEffect(() => {
        let live = true;
        fetch('/api/friends/top-games', { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : { top: null }))
            .then((d: { top?: Top | null }) => {
                if (live) setTop(d.top?.games?.length ? d.top : null);
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, []);

    if (!top) return null;
    return (
        <div data-testid="group-top" className={className}>
            <GameRail
                bleed
                ranked
                id="group-top"
                title={t(top.group.family ? 'home.groupTop.family' : 'home.groupTop.friends')}
                subtitle={t('home.groupTop.sub', { name: top.group.name })}
                games={top.games}
                onOpen={(g, position) => void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: 'group_top', gameSlug: g.id, position } })}
            />
        </div>
    );
}
