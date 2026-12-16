'use client';

/**
 * One request per group for the story summary, shared by <StoryEntry> and
 * <StoryLanterns> on the same page (module-level cache, dropped on failure).
 */

import { useEffect, useState } from 'react';
import type { StorySummary } from '@/src/lib/story/server';

const cache = new Map<string, Promise<StorySummary | null>>();

export function fetchStorySummary(groupId: string): Promise<StorySummary | null> {
    let p = cache.get(groupId);
    if (!p) {
        p = fetch(`/api/story/${groupId}`, { credentials: 'same-origin', cache: 'no-store' })
            .then((r) => (r.ok ? (r.json() as Promise<StorySummary>) : null))
            .catch(() => null);
        p.then((v) => {
            if (!v) cache.delete(groupId);
        });
        cache.set(groupId, p);
        // Fresh again on the next visit to the page.
        setTimeout(() => cache.delete(groupId), 30_000);
    }
    return p;
}

/** Undefined while loading, null when there is nothing to show (signed out, not a member, offline). */
export function useStorySummary(groupId: string): StorySummary | null | undefined {
    const [data, setData] = useState<StorySummary | null | undefined>(undefined);
    useEffect(() => {
        if (!groupId) return;
        let live = true;
        void fetchStorySummary(groupId).then((v) => live && setData(v));
        return () => {
            live = false;
        };
    }, [groupId]);
    return data;
}

export async function getJson<T>(url: string): Promise<{ ok: boolean; status: number; data: T | null }> {
    try {
        const res = await fetch(url, { credentials: 'same-origin', cache: 'no-store' });
        const data = res.ok ? ((await res.json()) as T) : null;
        return { ok: res.ok, status: res.status, data };
    } catch {
        return { ok: false, status: 0, data: null };
    }
}

/** Where a group's own page is: friends and family groups have their own menu. */
export const groupHref = (groupId: string, kind: 'FRIENDS' | 'FAMILY') => `${kind === 'FAMILY' ? '/family' : '/friends'}/${groupId}`;
export const storyHref = (groupId: string, chapter?: number) => `/friends/${groupId}/story${chapter ? `/${chapter}` : ''}`;
