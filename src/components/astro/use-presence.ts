'use client';

/**
 * A2 · "Tôi đã ở đó": while a 3D scene of the Solar System is open, tell the server once. The
 * body carries no time; the server records a moment only if one is within ±10 minutes by its own
 * clock (and the database checks again). Outside every window the answer is simply empty.
 */

import { useEffect, useRef, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';

export interface PresenceResult {
    recorded: { eventId: string; id: number; seenAt: string }[];
}

export function useAstroPresence(active: boolean, opts: { groupId?: string; eventId?: string } = {}): PresenceResult | null {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [result, setResult] = useState<PresenceResult | null>(null);
    const sent = useRef(false);
    const { groupId, eventId } = opts;
    useEffect(() => {
        if (!active || sent.current) return;
        // A device player is still loading: wait for it (a guest is known by its device headers).
        if (player && !identity) return;
        sent.current = true;
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (identity && identity.kind !== 'ephemeral') Object.assign(headers, authHeaders(identity));
        fetch('/api/astro/presence', {
            method: 'POST',
            headers,
            credentials: 'same-origin',
            body: JSON.stringify({ ...(eventId ? { eventId } : {}), ...(groupId ? { groupId } : {}) }),
        })
            .then(async (res) => (res.ok ? setResult((await res.json()) as PresenceResult) : setResult({ recorded: [] })))
            .catch(() => setResult({ recorded: [] }));
    }, [active, player, identity, groupId, eventId]);
    return result;
}
