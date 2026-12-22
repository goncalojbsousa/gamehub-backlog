'use client';

/**
 * Shows the level-up screen once per level (docs/nghiep-vu/75-sua-tram-9kship.md §9). Mounted on the
 * home page, on Chip's pages and inside the result card, so never while a round is being played.
 *
 * This device remembers the last level it celebrated (IndexedDB `meta`). The first time it sees a
 * player it only writes the level down: someone who already is level 5 is not congratulated for it.
 * The screen itself is import()ed when there is something to show.
 */

import dynamic from 'next/dynamic';
import { optional } from '@/src/lib/perf/optional';
import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { getMeta, setMeta } from '@/src/lib/player/record';
import { levelKey } from '@/src/lib/chip/station-keys';

const LevelUp = dynamic(() => optional(import('./level-up').then((m) => m.LevelUp)), { ssr: false });

export function LevelUpHost() {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const playerId = identity && !identity.ephemeral ? identity.playerId : null;
    // Just after a sign-in the numbers may still be the guest's: wait for this player's own.
    const level = playerId && player?.progress?.playerId === playerId ? player.progress.level : null;
    const [up, setUp] = useState<{ from: number; to: number } | null>(null);

    useEffect(() => {
        if (!playerId || level === null) return;
        let live = true;
        getMeta<number>(levelKey(playerId))
            .then((seen) => {
                if (typeof seen !== 'number') return setMeta(levelKey(playerId), level);
                if (live && level > seen) setUp({ from: seen, to: level });
            })
            .catch(() => undefined);
        return () => {
            live = false;
        };
    }, [playerId, level]);

    const close = useCallback(() => setUp(null), []);
    // Written down as soon as it is on the screen, not on closing: leaving right after "Tiếp tục" must not show it twice.
    const shown = useCallback(() => {
        if (playerId && up) void setMeta(levelKey(playerId), up.to).catch(() => undefined);
    }, [playerId, up]);

    return up ? <LevelUp from={up.from} to={up.to} onShown={shown} onClose={close} /> : null;
}
