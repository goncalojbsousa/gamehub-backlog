'use client';

/**
 * H4 · H5 · The ship a page shows: a group's (members only, signed in) or the player's own
 * (guest or account). The pictures draw at once; the ship only lights up what it collected.
 */

import { useCallback, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { ShipState } from './ship';

export type ShipRef = { kind: 'group'; groupId: string } | { kind: 'player' };

export type ShipLoad =
    | { status: 'loading' }
    | { status: 'ready'; ship: ShipState }
    /** A player ship the server does not know yet (a new guest): nothing collected, Earth is home. */
    | { status: 'fresh' }
    | { status: 'signIn' }
    | { status: 'notMember' }
    | { status: 'error' };

export function shipBase(ref: ShipRef): string {
    return ref.kind === 'group' ? `/friends/${ref.groupId}/journey` : '/journey';
}

export function useShip(ref: ShipRef): { load: ShipLoad; retry: () => void } {
    const { status } = useSession();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const hasPlayer = player !== null;
    const [load, setLoad] = useState<ShipLoad>({ status: 'loading' });
    const [attempt, setAttempt] = useState(0);
    const retry = useCallback(() => {
        setLoad({ status: 'loading' });
        setAttempt((n) => n + 1);
    }, []);
    const groupId = ref.kind === 'group' ? ref.groupId : null;

    useEffect(() => {
        let live = true;
        const settle = (next: ShipLoad) => {
            if (live) setLoad(next);
        };
        if (groupId) {
            if (status === 'loading') return;
            if (status !== 'authenticated') {
                settle({ status: 'signIn' });
                return;
            }
            fetch(`/friends/${groupId}/journey/system/ship`, { cache: 'no-store', credentials: 'same-origin' })
                .then(async (res) => {
                    if (res.ok) settle({ status: 'ready', ship: (await res.json()) as ShipState });
                    else if (res.status === 401) settle({ status: 'signIn' });
                    else if (res.status === 403 || res.status === 400) settle({ status: 'notMember' });
                    else settle({ status: 'error' });
                })
                .catch(() => settle({ status: 'error' }));
        } else {
            if (!identity) {
                // No player provider (or no identity yet): wait; a device without storage stays fresh.
                if (!hasPlayer) settle({ status: 'fresh' });
                return;
            }
            if (identity.kind === 'ephemeral') {
                settle({ status: 'fresh' });
                return;
            }
            fetch('/journey/system/ship', { headers: authHeaders(identity), cache: 'no-store', credentials: 'same-origin' })
                .then(async (res) => {
                    if (res.ok) settle({ status: 'ready', ship: (await res.json()) as ShipState });
                    else if (res.status === 401 || res.status === 409) settle({ status: 'fresh' });
                    else settle({ status: 'error' });
                })
                .catch(() => settle({ status: 'error' }));
        }
        return () => {
            live = false;
        };
    }, [groupId, status, identity, hasPlayer, attempt]);

    return { load, retry };
}
