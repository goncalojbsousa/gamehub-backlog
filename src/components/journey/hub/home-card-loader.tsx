'use client';

/**
 * H1 · Thẻ hành trình trên trang chủ: one thin card, never more, placed below the first screen's
 * games (tài liệu 23, mục 0, 15). Nothing for a first-time visitor or a ship that has not moved,
 * so their home page is exactly as before. Asks /api/journey at an idle moment after the page is
 * up, then loads the card's own code: the home page stays static and its LCP never waits on this.
 */

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { JourneyPayload } from './model';

const JourneyHomeCard = dynamic(() => import('./home-card').then((m) => m.JourneyHomeCard), { ssr: false });

/** Per tab only: the player's own ship figures. */
const CACHE_KEY = 'g9k:j3:home';

export function JourneyHomeCardLoader() {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [data, setData] = useState<JourneyPayload | null>(null);

    useEffect(() => {
        if (!identity || identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) return;
        try {
            const raw = sessionStorage.getItem(CACHE_KEY);
            if (raw) setData(JSON.parse(raw) as JourneyPayload);
        } catch {
            // Private mode: the card just comes a little later.
        }
        let cancelled = false;
        const run = () => {
            void fetch('/api/journey', { credentials: 'same-origin', cache: 'no-store', headers: identity.kind === 'guest' ? authHeaders(identity) : {} })
                .then((r) => (r.ok ? (r.json() as Promise<JourneyPayload>) : null))
                .then((d) => {
                    if (cancelled) return;
                    setData(d);
                    try {
                        if (d) sessionStorage.setItem(CACHE_KEY, JSON.stringify(d));
                        else sessionStorage.removeItem(CACHE_KEY);
                    } catch {
                        // ignore
                    }
                })
                .catch(() => undefined);
        };
        const idle = typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(run, { timeout: 2500 }) : window.setTimeout(run, 300);
        return () => {
            cancelled = true;
            if (typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle);
            else window.clearTimeout(idle);
        };
    }, [identity]);

    // Same rule as homeCardVisible() in ./model, inlined so the home bundle does not carry the stage table.
    return data && (data.xp > 0 || data.done > 0) ? <JourneyHomeCard data={data} /> : null;
}
