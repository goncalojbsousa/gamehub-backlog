'use client';

/**
 * Phòng thí nghiệm quỹ đạo · calls to /api/three-body with the player's identity: a guest by its device
 * headers, an account by its session cookie (the same player the journey uses).
 */

import { useCallback, useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { Step } from '@/src/lib/astro/orbit-lab-window';

export function useTbFetch(): { ready: boolean; call: (path: string, init?: { method?: string; body?: unknown }) => Promise<Response> } {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    // A device player still loading: wait (a guest is known by its device headers).
    const ready = !player || Boolean(identity);
    const call = useCallback(
        (path: string, init: { method?: string; body?: unknown } = {}) => {
            const headers: Record<string, string> = {};
            if (init.body !== undefined) headers['Content-Type'] = 'application/json';
            if (identity && identity.kind !== 'ephemeral') Object.assign(headers, authHeaders(identity));
            return fetch(path, {
                method: init.method ?? 'GET',
                headers,
                cache: 'no-store',
                credentials: 'same-origin',
                body: init.body === undefined ? undefined : JSON.stringify(init.body),
            });
        },
        [identity]
    );
    return { ready, call };
}

/** The badge steps done (03–10/01/2027); `mark` adds one the server just counted. */
export function useWindowSteps(): { steps: Step[] | null; mark: (s: Step) => void } {
    const { ready, call } = useTbFetch();
    const [steps, setSteps] = useState<Step[] | null>(null);
    useEffect(() => {
        if (!ready) return;
        let live = true;
        call('/api/three-body/week')
            .then(async (r) => (live ? setSteps(r.ok ? ((await r.json()) as { steps: Step[] }).steps : []) : null))
            .catch(() => live && setSteps([]));
        return () => {
            live = false;
        };
    }, [ready, call]);
    const mark = useCallback((s: Step) => setSteps((cur) => (cur?.includes(s) ? cur : [...(cur ?? []), s])), []);
    return { steps, mark };
}
