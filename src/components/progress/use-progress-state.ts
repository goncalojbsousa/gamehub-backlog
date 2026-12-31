'use client';

import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';

/** Longer than the provider waits for its outbox before it reads the numbers. */
const GIVE_UP_MS = 10_000;

/**
 * Whether the player's numbers are known. Until they are, a page must not draw level 1 and zeros: a player on level 3
 * would read that everything is gone. A browser that keeps nothing (`ephemeral`) has no numbers to wait for.
 */
export function useProgressState(): { state: 'loading' | 'ready' | 'failed'; retry: () => void } {
    const player = useOptionalPlayer();
    const refresh = player?.refresh;
    const ready = Boolean(player?.progress || player?.identity?.ephemeral);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);
    useEffect(() => {
        if (ready) return;
        setFailed(false);
        const timer = setTimeout(() => setFailed(true), GIVE_UP_MS);
        return () => clearTimeout(timer);
    }, [ready, attempt]);
    const retry = useCallback(() => {
        setAttempt((n) => n + 1);
        void refresh?.();
    }, [refresh]);
    return { state: ready ? 'ready' : failed ? 'failed' : 'loading', retry };
}
