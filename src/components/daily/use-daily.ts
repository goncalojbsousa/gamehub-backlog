'use client';

/**
 * B3 · Today's challenge for the current player. Reads GET /api/daily with the
 * device's credentials and reads again whenever a sync brings a new progress
 * snapshot, so the bar moves a few seconds after each round.
 */

import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';

export type DailyGoal = 'SCORE' | 'ROUNDS' | 'PLAY_MINUTES';

export interface DailyData {
    challenge: { day: string; gameSlug: string; goal: DailyGoal; target: number; skill: string | null } | null;
    game: { id: string; title: string; image: string; category: string } | null;
    progress: { rounds: number; playMs: number; bestScore: number | null; done: boolean } | null;
    week: Array<{ day: string; active: boolean }> | null;
    streak: { current: number; longest: number } | null;
}

export function useDaily(): { data: DailyData | null; loading: boolean; failed: boolean; retry: () => void } {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const version = player?.progress ? `${player.progress.totalXp}:${player.progress.currentStreak}` : '';
    const [data, setData] = useState<DailyData | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let cancelled = false;
        const headers = identity && !identity.ephemeral ? authHeaders(identity) : undefined;
        fetch('/api/daily', { headers, credentials: 'same-origin', cache: 'no-store' })
            .then((res) => (res.ok ? (res.json() as Promise<DailyData>) : Promise.reject(new Error(String(res.status)))))
            .then((next) => {
                if (!cancelled) {
                    setData(next);
                    setFailed(false);
                }
            })
            .catch(() => {
                if (!cancelled) setFailed(true);
            });
        return () => {
            cancelled = true;
        };
    }, [identity, version, attempt]);

    const retry = () => {
        setFailed(false);
        setAttempt((n) => n + 1);
    };
    return { data, loading: !data && !failed, failed, retry };
}

/** Progress toward the goal, 0..1. */
export function goalRatio(data: DailyData): number {
    const c = data.challenge;
    const p = data.progress;
    if (!c || !p) return 0;
    if (p.done) return 1;
    const value = c.goal === 'ROUNDS' ? p.rounds : c.goal === 'PLAY_MINUTES' ? p.playMs / 60_000 : (p.bestScore ?? 0);
    return Math.max(0, Math.min(1, value / Math.max(1, c.target)));
}
