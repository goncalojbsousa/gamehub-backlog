/**
 * One-time move of the pre-Phase-1 localStorage data into IndexedDB, under the
 * current guest's player id. localStorage is left untouched so a rollback to
 * the old build still finds it. Runs once per device (meta.migratedLocalStorage).
 */

import { inTx, req } from './db';
import { MAX_RECENT } from './record';

const RECENT_KEY = 'game9k.recentlyPlayed.v1';
const PLAN_PREFIX = 'g9k:plan:v1:';
const PASSPORT_KEY = 'g9k:passport:v1';
const META_KEY = 'migratedLocalStorage';

interface LegacyPlan {
    v: 1;
    term: string;
    done: number[];
    current: number;
    updated: number;
}

function readJson(storage: Storage, key: string): unknown {
    try {
        const raw = storage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function isPlan(value: unknown): value is LegacyPlan {
    const v = value as LegacyPlan | null;
    return Boolean(v) && v!.v === 1 && typeof v!.term === 'string' && Array.isArray(v!.done);
}

export async function migrateLegacyStorage(playerId: string, storage: Storage | null = safeLocalStorage()): Promise<boolean> {
    if (!storage) return false;
    // Moved once already, as on nearly every visit: a read is enough (see getOrCreateGuest).
    if (await inTx(['meta'], 'readonly', (tx) => req(tx.objectStore('meta').get(META_KEY)))) return false;
    return inTx(['meta', 'recent', 'plans'], 'readwrite', async (tx) => {
        const meta = tx.objectStore('meta');
        if (await req(meta.get(META_KEY))) return false;

        const recentIds = readJson(storage, RECENT_KEY);
        if (Array.isArray(recentIds)) {
            const ids = recentIds.filter((id): id is string => typeof id === 'string').slice(0, MAX_RECENT);
            if (ids.length) {
                const recent = tx.objectStore('recent');
                const existing = (await req(recent.get(playerId))) as { ids: string[] } | undefined;
                const merged = [...(existing?.ids ?? []), ...ids].filter((id, i, all) => all.indexOf(id) === i);
                await req(recent.put({ playerId, ids: merged.slice(0, MAX_RECENT) }));
            }
        }

        const plans = tx.objectStore('plans');
        for (let i = 0; i < storage.length; i++) {
            const key = storage.key(i);
            if (!key || !key.startsWith(PLAN_PREFIX)) continue;
            const plan = readJson(storage, key);
            if (!isPlan(plan)) continue;
            const termKey = key.slice(PLAN_PREFIX.length);
            await req(plans.put({ playerId, termKey, ...plan }));
        }

        const passport = readJson(storage, PASSPORT_KEY) as { v?: number; shares?: number } | null;
        const shares = passport?.v === 1 && typeof passport.shares === 'number' ? passport.shares : 0;

        await req(meta.put({ key: META_KEY, at: new Date().toISOString(), playerId, legacyShares: shares }));
        return true;
    });
}

function safeLocalStorage(): Storage | null {
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
        return null;
    }
}
