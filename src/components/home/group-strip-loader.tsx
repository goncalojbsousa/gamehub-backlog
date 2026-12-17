'use client';

/**
 * S5 · N1 "Nhóm của bạn" loader (docs/nghiep-vu/19-trang-chu-n1.md §3).
 *
 * Renders nothing for guests and players without a group, so their home page
 * is exactly as before. For a signed-in player it waits for an idle moment
 * after the page is up, asks S1's /api/friends (then /api/friends/streaks), and
 * only then loads the strip's own code: the home page stays static and its
 * LCP image never waits on this.
 */

import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import { useUser } from '@/src/context/userContext';
import { pickStripGroup, type ApiGroup, type ApiStreak, type StripGroup } from './group-strip-model';

const GroupStrip = dynamic(() => import('./group-strip').then((m) => m.GroupStrip), { ssr: false });

/** Per tab only: group figures, no member names. */
const CACHE_KEY = 'g9k:s5:strip';

function readCache(): StripGroup | null {
    try {
        const raw = sessionStorage.getItem(CACHE_KEY);
        return raw ? (JSON.parse(raw) as StripGroup) : null;
    } catch {
        return null;
    }
}

function writeCache(group: StripGroup | null) {
    try {
        if (group) sessionStorage.setItem(CACHE_KEY, JSON.stringify(group));
        else sessionStorage.removeItem(CACHE_KEY);
    } catch {
        // Private mode or storage full: the strip just loads a little later next time.
    }
}

async function getJson<T>(url: string): Promise<T | null> {
    try {
        const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
        return res.ok ? ((await res.json()) as T) : null;
    } catch {
        return null;
    }
}

const whenIdle = (run: () => void): (() => void) => {
    if (typeof window.requestIdleCallback === 'function') {
        const id = window.requestIdleCallback(run, { timeout: 2000 });
        return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(run, 200);
    return () => window.clearTimeout(id);
};

export function GroupStripLoader() {
    const { isAuthenticated, isLoading } = useUser();
    const [group, setGroup] = useState<StripGroup | null>(null);

    useEffect(() => {
        if (isLoading) return;
        if (!isAuthenticated) {
            setGroup(null);
            writeCache(null);
            return;
        }
        const cached = readCache();
        if (cached) setGroup(cached);
        let cancelled = false;
        const cancelIdle = whenIdle(() => {
            void (async () => {
                const friends = await getJson<{ groups?: ApiGroup[] }>('/api/friends');
                if (cancelled) return;
                if (!friends) {
                    // Signed out on the server or an error: show nothing rather than an old figure.
                    setGroup(null);
                    writeCache(null);
                    return;
                }
                const first = pickStripGroup(friends.groups, []);
                setGroup(first);
                if (!first) {
                    writeCache(null);
                    return;
                }
                const streaks = await getJson<{ groups?: ApiStreak[] }>('/api/friends/streaks');
                if (cancelled) return;
                const full = pickStripGroup(friends.groups, streaks?.groups) ?? first;
                setGroup(full);
                writeCache(full);
            })();
        });
        return () => {
            cancelled = true;
            cancelIdle();
        };
    }, [isAuthenticated, isLoading]);

    return group ? <GroupStrip group={group} /> : null;
}
