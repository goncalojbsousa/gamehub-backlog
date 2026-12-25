'use client';

import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { PlayedGame } from '@/src/lib/player/played';

/** The player's own list, or (`userId`, admins only) another account's. `games` is null while loading. `enabled` false asks nothing. */
export function usePlayedGames(enabled = true, userId?: string) {
    const identity = useOptionalPlayer()?.identity ?? null;
    const [games, setGames] = useState<PlayedGame[] | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (!enabled || !identity) return;
        let live = true;
        setError(null);
        if (identity.ephemeral) {
            setGames([]);
            return;
        }
        fetch(userId ? `/api/player/played?user=${encodeURIComponent(userId)}` : '/api/player/played', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' })
            .then(async (res) => {
                const body = await res.json().catch(() => null);
                if (!res.ok) throw new Error(`${res.status} ${body?.error ?? res.statusText}`);
                if (live) setGames(body.games);
            })
            .catch((e: Error) => live && setError(e.message));
        return () => {
            live = false;
        };
    }, [enabled, userId, identity, attempt]);
    return { games, error, retry: useCallback(() => setAttempt((n) => n + 1), []) };
}
