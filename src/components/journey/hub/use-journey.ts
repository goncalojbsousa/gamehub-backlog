'use client';

/**
 * H1 · J3: load a ship from /api/journey (my own ship, guests too) or /api/journey/group/[id],
 * and mark H3 moments seen. A device without a registered player (first visit, private mode)
 * gets an empty ship at Trái Đất, so the page always shows the first step.
 */

import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { STAGES } from '@/src/lib/journey/stages';
import type { JourneyPayload } from './model';

export type JourneySource = { kind: 'me' } | { kind: 'group'; id: string };
export type JourneyState = 'loading' | 'ready' | 'error' | 'missing';

/** A ship that has not moved yet: stage 1, nothing collected. */
export function emptyJourney(): JourneyPayload {
    return {
        ship: { kind: 'PLAYER', groupId: null, name: null, family: false, members: 1 },
        xp: 0,
        done: 0,
        current: 1,
        have: 0,
        target: STAGES[0].perPerson,
        percent: 0,
        waiting: false,
        expected: null,
        stamps: [],
        moments: [],
    };
}

export function useJourney(source: JourneySource) {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [data, setData] = useState<JourneyPayload | null>(null);
    const [state, setState] = useState<JourneyState>('loading');
    const key = source.kind === 'group' ? source.id : 'me';

    const headers = useCallback((): Record<string, string> => (identity && identity.kind === 'guest' ? authHeaders(identity) : {}), [identity]);

    const load = useCallback(async () => {
        if (source.kind === 'me') {
            if (!identity) return; // still resolving
            if (identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) {
                setData(emptyJourney());
                setState('ready');
                return;
            }
        }
        const url = source.kind === 'me' ? '/api/journey' : `/api/journey/group/${source.id}`;
        try {
            const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: headers() });
            if (res.ok) {
                setData((await res.json()) as JourneyPayload);
                setState('ready');
            } else if (source.kind === 'me' && (res.status === 401 || res.status === 409)) {
                setData(emptyJourney());
                setState('ready');
            } else {
                setState(res.status === 404 || res.status === 400 ? 'missing' : 'error');
            }
        } catch {
            setState('error');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [key, identity, headers]);

    useEffect(() => {
        void load();
    }, [load]);

    /** The moments were watched or skipped: drop them here, tell the server (best effort). */
    const markSeen = useCallback(
        async (ids: number[]) => {
            if (!ids.length) return;
            setData((d) => (d ? { ...d, moments: d.moments.filter((m) => !ids.includes(m.id)) } : d));
            await fetch('/api/journey/seen', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'Content-Type': 'application/json', ...headers() },
                body: JSON.stringify({ ids }),
            }).catch(() => undefined);
        },
        [headers]
    );

    return { data, state, reload: load, markSeen };
}
