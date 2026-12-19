'use client';

/**
 * Nuôi Chip · đợt 2: the family group and Chip's diary from GET /api/chip/garden (members only).
 * Small on purpose: /chip/home loads it with the page, the cards that draw it load after.
 */
import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { EMPTY_GARDEN, type GardenPayload } from './garden';

export function useGarden(): { garden: GardenPayload; loaded: boolean } {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [state, setState] = useState<{ garden: GardenPayload; loaded: boolean }>({ garden: EMPTY_GARDEN, loaded: false });
    useEffect(() => {
        if (!identity) return;
        if (identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) {
            setState({ garden: EMPTY_GARDEN, loaded: true });
            return;
        }
        let live = true;
        void fetch('/api/chip/garden', { credentials: 'same-origin', cache: 'no-store', headers: identity.kind === 'guest' ? authHeaders(identity) : {} })
            .then((r) => (r.ok ? (r.json() as Promise<GardenPayload>) : EMPTY_GARDEN))
            .catch(() => EMPTY_GARDEN)
            .then((g) => live && setState({ garden: g ?? EMPTY_GARDEN, loaded: true }));
        return () => {
            live = false;
        };
    }, [identity]);
    return state;
}

