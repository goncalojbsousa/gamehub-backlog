/**
 * Device-local progress for a Game Plan's three stages (design S6).
 *
 * Patterns taken from two open-source references the user pointed at:
 *  - `ta-falado#19` — one small typed storage module wrapped in try/catch
 *    with an in-memory fallback, so private browsing / blocked storage
 *    degrades to "no persistence" instead of a crash;
 *  - `javascript-react-learning-hub` — a versioned key and a validated
 *    shape on read, so a future format change can't render NaN on screen.
 *
 * Deliberately NOT server state: Zero-Tracking (charter commitment #2) means
 * a child's stage completions never leave the device — there is nothing to
 * leak, delete, or sync, and a shared link still reproduces the plan itself
 * (the plan is a function of `?term=`; only the ✓ marks are local).
 */

export interface PlanProgress {
    /** Format version — bump when the shape changes; readers reject others. */
    v: 1;
    /** Whitespace-normalised term, so the bar can rebuild the /search URL. */
    term: string;
    /** Stage numbers (1–3) the player has explicitly marked done. */
    done: number[];
    /** The stage currently in flight (1–3); 4 = all three complete. */
    current: number;
    /** Epoch ms of the last write — lets a future cleanup ignore stale rows. */
    updated: number;
}

const KEY_PREFIX = 'g9k:plan:v1:';

/**
 * In-memory stand-in used when localStorage throws (Safari private mode,
 * iframe sandbox, quota). Progress then survives navigation within the tab
 * session but not a reload — which is exactly the documented degradation.
 */
const memory = new Map<string, string>();

function readRaw(key: string): string | null {
    const fromMemory = memory.get(key);
    if (fromMemory !== undefined) return fromMemory;
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeRaw(key: string, value: string): void {
    memory.set(key, value);
    try {
        window.localStorage.setItem(key, value);
    } catch {
        /* memory copy already saved — best effort is the whole contract */
    }
}

function isStage(n: unknown): n is number {
    return n === 1 || n === 2 || n === 3;
}

function parse(raw: string | null): PlanProgress | null {
    if (!raw) return null;
    try {
        const data = JSON.parse(raw) as Partial<PlanProgress>;
        if (
            data.v !== 1 ||
            typeof data.term !== 'string' ||
            !Array.isArray(data.done) ||
            !data.done.every(isStage) ||
            !isStage(data.current) && data.current !== 4 ||
            typeof data.updated !== 'number'
        ) {
            return null;
        }
        return {
            v: 1,
            term: data.term,
            done: [...new Set(data.done)].sort(),
            current: data.current,
            updated: data.updated,
        };
    } catch {
        return null;
    }
}

/** Read the progress record for a plan hash, or null when none/invalid. */
export function loadProgress(hash: string): PlanProgress | null {
    if (typeof window === 'undefined') return null;
    return parse(readRaw(KEY_PREFIX + hash));
}

/**
 * Create-or-update the record after the player marks a stage finished.
 *
 * `current` advances to the first stage not yet done (4 when all are), which
 * is what the panel's "Tiếp Chặng N" and the completion celebration key off.
 * Writes are idempotent: marking the same stage twice is a no-op re-save.
 */
export function markStageDone(hash: string, term: string, stage: number): PlanProgress | null {
    if (typeof window === 'undefined' || !isStage(stage)) return null;
    const existing = loadProgress(hash);
    const done = new Set(existing?.done ?? []);
    done.add(stage);
    const doneList = [...done].sort();
    const current = ([1, 2, 3] as const).find((s) => !doneList.includes(s)) ?? 4;
    const next: PlanProgress = {
        v: 1,
        term: existing?.term ?? term,
        done: doneList,
        current,
        updated: Date.now(),
    };
    writeRaw(KEY_PREFIX + hash, JSON.stringify(next));
    // Tell the panel (same tab) without a reload — pattern from ta-falado#19
    // "Finished marks update without a full reload".
    try {
        window.dispatchEvent(new CustomEvent('game9k:plan-progress', { detail: { hash } }));
    } catch {
        /* CustomEvent unavailable — the listener on next focus still catches it */
    }
    return next;
}

/** Convenience for the panel: has this stage been completed? */
export function isDone(progress: PlanProgress | null, stage: number): boolean {
    return !!progress && progress.done.includes(stage);
}

/**
 * Every plan record on this device — the passport's data source (design S8).
 *
 * Scans the versioned prefix in localStorage AND the in-memory fallback map,
 * so a visitor in private browsing still sees their own journey for the
 * session. Deduped by hash; newest first.
 */
export function loadAllProgress(): Array<{ hash: string; progress: PlanProgress }> {
    if (typeof window === 'undefined') return [];
    const found = new Map<string, PlanProgress>();
    try {
        for (let i = 0; i < window.localStorage.length; i++) {
            const key = window.localStorage.key(i);
            if (!key || !key.startsWith(KEY_PREFIX)) continue;
            const record = parse(window.localStorage.getItem(key));
            if (record) found.set(key.slice(KEY_PREFIX.length), record);
        }
    } catch {
        /* blocked storage — the memory map below still has the session */
    }
    for (const [key, raw] of memory) {
        if (!key.startsWith(KEY_PREFIX)) continue;
        if (found.has(key.slice(KEY_PREFIX.length))) continue;
        const record = parse(raw);
        if (record) found.set(key.slice(KEY_PREFIX.length), record);
    }
    return [...found.entries()]
        .map(([hash, progress]) => ({ hash, progress }))
        .sort((a, b) => b.progress.updated - a.progress.updated);
}
