'use client';

/**
 * C5 · Reads GET /api/events/{slug} with the device's credentials, and again
 * whenever a sync brings a new progress snapshot (same pattern as B3) or the
 * Vietnam day changes while the page is open (a new game opens at midnight).
 */

import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { useToday } from '@/src/components/season/use-season';
import { vnDay } from '@/src/lib/player/ids';
import { authHeaders } from '@/src/lib/player/sync';
import type { EventPhase } from '@/src/lib/events/seasonal';
import type { DailyGoal } from '@/src/components/daily/use-daily';

export interface EventData {
    slug: string;
    start: string;
    end: string;
    today: string;
    phase: EventPhase;
    days: Array<{
        day: string;
        game: { id: string; title: string; image: string } | null;
        goal: DailyGoal | null;
        target: number | null;
        skill: string | null;
        done: boolean;
        points: number;
    }>;
    todayChallenge: {
        day: string;
        gameSlug: string;
        goal: DailyGoal;
        target: number;
        skill: string | null;
        progress: { rounds: number; playMs: number; bestScore: number | null; done: boolean } | null;
    } | null;
    score: { points: number; daysDone: number; badge: boolean } | null;
    boards: Array<{
        groupId: string;
        name: string;
        rows: Array<{ nickname: string; me: boolean; points: number | null; daysDone: number | null }>;
    }> | null;
    signedIn: boolean;
}

export function useEvent(slug: string): { data: EventData | null; failed: boolean } {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const version = player?.progress ? `${player.progress.totalXp}:${player.progress.currentStreak}` : '';
    const [openedOn] = useState(vnDay);
    const today = useToday();
    const newDay = today && today !== openedOn ? today : '';
    const [data, setData] = useState<EventData | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;
        const headers = identity && !identity.ephemeral ? authHeaders(identity) : undefined;
        fetch(`/api/events/${encodeURIComponent(slug)}`, { headers, credentials: 'same-origin', cache: 'no-store' })
            .then((res) => (res.ok ? (res.json() as Promise<EventData>) : Promise.reject(new Error(String(res.status)))))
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
    }, [slug, identity, version, newDay]);

    return { data, failed };
}
