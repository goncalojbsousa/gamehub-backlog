'use client';

/**
 * "Bốn tín hiệu" · the player's progress (GET /api/four-signals) and a clock that follows the
 * server's. `?at=` and `?demo=` are passed on to the API, which honours them only on a test server
 * (G9K_TEST_CLOCK=1); in production they change nothing.
 */

import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { FourSignalsView } from '@/src/lib/four-signals/server';

function testParams(): string {
    try {
        const from = new URLSearchParams(window.location.search);
        const out = new URLSearchParams();
        for (const k of ['at', 'demo']) {
            const v = from.get(k);
            if (v) out.set(k, v);
        }
        return out.toString();
    } catch {
        return '';
    }
}

export function useFourSignals(groupId?: string): { view: FourSignalsView | null; failed: boolean; offset: number; retry: () => void } {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [view, setView] = useState<FourSignalsView | null>(null);
    const [failed, setFailed] = useState(false);
    const [offset, setOffset] = useState(0);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (player && !identity) return;
        const headers: Record<string, string> = {};
        if (identity && identity.kind !== 'ephemeral') Object.assign(headers, authHeaders(identity));
        const q = new URLSearchParams(testParams());
        if (groupId) q.set('group', groupId);
        let live = true;
        const asked = Date.now();
        fetch(`/api/four-signals${q.toString() ? `?${q}` : ''}`, { headers, cache: 'no-store', credentials: 'same-origin' })
            .then(async (r) => {
                if (!live) return;
                if (!r.ok) return setFailed(true);
                const data = (await r.json()) as FourSignalsView;
                setOffset(Date.parse(data.now) - (asked + Date.now()) / 2);
                setView(data);
                setFailed(Boolean(data.unavailable));
            })
            .catch(() => live && setFailed(true));
        return () => {
            live = false;
        };
    }, [player, identity, groupId, attempt]);

    const retry = useCallback(() => {
        setFailed(false);
        setAttempt((a) => a + 1);
    }, []);
    return { view, failed, offset, retry };
}

/** Now (ms) on the server's clock, ticking every `everyMs`; null before mount. */
export function useCampaignNow(offset: number, everyMs = 1000): number | null {
    const [now, setNow] = useState<number | null>(null);
    useEffect(() => {
        setNow(Date.now() + offset);
        const id = window.setInterval(() => setNow(Date.now() + offset), everyMs);
        return () => window.clearInterval(id);
    }, [offset, everyMs]);
    return now;
}
