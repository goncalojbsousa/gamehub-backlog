/**
 * Progress for a Game Plan's three stages (design S6, spec 02 A6).
 *
 * Reads stay synchronous for the panel and the play bar: they come from an
 * in-tab cache. The durable copy lives in the IndexedDB store `plans` under
 * the player's id, and every finished stage is also sent to the server as a
 * `plan_stage_done` track event, so a player who signs in on another device
 * gets their ✓ marks back. `PlanSync` (mounted by the PlayerProvider) does the
 * IndexedDB and server half; this module only fires and listens to events.
 *
 * Records written by the old localStorage version are moved into IndexedDB
 * once (see `takeLegacyRecords`).
 */

export interface PlanProgress {
    /** Format version — bump when the shape changes; readers reject others. */
    v: 1;
    /** Whitespace-normalised term, so the bar can rebuild the /search URL. */
    term: string;
    /** Stage numbers (1–3) the player has explicitly marked done. */
    done: number[];
    /**
     * Stages the player says they played together with someone (family,
     * friends). A deed, counted like any other: never required, never a
     * condition for the next stage. Absent on records written before it.
     */
    together?: number[];
    /** The stage currently in flight (1–3); 4 = all three complete. */
    current: number;
    /** Epoch ms of the last write. */
    updated: number;
}

/** Fired on window whenever the cache changes; `stage` is set for a new ✓ by this player. */
export const PLAN_EVENT = 'game9k:plan-progress';
export interface PlanEventDetail {
    hash: string | null;
    term?: string;
    stage?: number;
    /** The new mark is "played this stage together with someone". */
    together?: boolean;
}

/** Sorted, de-duplicated stage list; drops anything that is not 1–3. */
function stages(list: readonly unknown[] | undefined): number[] {
    return [...new Set((list ?? []).filter(isStage))].sort();
}

/** Puts `together` on a record only when it holds something, so old shapes stay byte-identical. */
function withTogether(base: Omit<PlanProgress, 'together'>, together: number[]): PlanProgress {
    return together.length ? { ...base, together } : base;
}

const LEGACY_PREFIX = 'g9k:plan:v1:';

/** The in-tab cache: plan hash → record. */
const memory = new Map<string, PlanProgress>();

function emit(detail: PlanEventDetail): void {
    try {
        window.dispatchEvent(new CustomEvent<PlanEventDetail>(PLAN_EVENT, { detail }));
    } catch {
        /* CustomEvent unavailable — listeners re-read on their next render */
    }
}

function isStage(n: unknown): n is number {
    return n === 1 || n === 2 || n === 3;
}

function parse(raw: string | null): PlanProgress | null {
    if (!raw) return null;
    try {
        const data = JSON.parse(raw) as Partial<PlanProgress>;
        return validate(data);
    } catch {
        return null;
    }
}

/** Accepts a stored or received record only when every field is sane. */
export function validate(data: Partial<PlanProgress> | null | undefined): PlanProgress | null {
    if (
        !data ||
        data.v !== 1 ||
        typeof data.term !== 'string' ||
        !Array.isArray(data.done) ||
        !data.done.every(isStage) ||
        (!isStage(data.current) && data.current !== 4) ||
        typeof data.updated !== 'number' ||
        (data.together !== undefined && !Array.isArray(data.together))
    ) {
        return null;
    }
    return withTogether(
        {
            v: 1,
            term: data.term,
            done: [...new Set(data.done)].sort(),
            current: data.current,
            updated: data.updated,
        },
        stages(data.together),
    );
}

/** Stage in flight: the first one not done, 4 when all three are. */
export function currentStage(done: readonly number[]): number {
    return ([1, 2, 3] as const).find((s) => !done.includes(s)) ?? 4;
}

/** Union of two records of the same plan: a ✓ is never lost. */
export function mergeProgress(a: PlanProgress | null, b: PlanProgress | null): PlanProgress | null {
    if (!a) return b;
    if (!b) return a;
    const done = [...new Set([...a.done, ...b.done])].filter(isStage).sort();
    return withTogether(
        {
            v: 1,
            term: a.term || b.term,
            done,
            current: currentStage(done),
            updated: Math.max(a.updated, b.updated),
        },
        stages([...(a.together ?? []), ...(b.together ?? [])]),
    );
}

/** Read the progress record for a plan hash, or null when none/invalid. */
export function loadProgress(hash: string): PlanProgress | null {
    if (typeof window === 'undefined') return null;
    return memory.get(hash) ?? null;
}

/**
 * Merge records from IndexedDB or the server into the cache. Returns the
 * hashes whose record changed, and tells the listeners once.
 */
export function hydrateProgress(records: Array<{ hash: string; progress: PlanProgress }>): string[] {
    if (typeof window === 'undefined') return [];
    const changed: string[] = [];
    for (const { hash, progress } of records) {
        const before = memory.get(hash) ?? null;
        const next = mergeProgress(before, progress);
        if (
            next &&
            (!before ||
                next.done.length !== before.done.length ||
                (next.together?.length ?? 0) !== (before.together?.length ?? 0) ||
                next.term !== before.term)
        ) {
            memory.set(hash, next);
            changed.push(hash);
        }
    }
    if (changed.length) emit({ hash: null });
    return changed;
}

/** Forget the cache (sign-out or a switch of player on this device). */
export function resetProgressCache(): void {
    if (typeof window === 'undefined') return;
    memory.clear();
    emit({ hash: null });
}

/**
 * Records left by the localStorage version: returned once, then removed, so
 * the caller can move them into IndexedDB.
 */
export function takeLegacyRecords(): Array<{ hash: string; progress: PlanProgress }> {
    if (typeof window === 'undefined') return [];
    const found: Array<{ hash: string; progress: PlanProgress }> = [];
    try {
        const keys: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
            const key = window.localStorage.key(i);
            if (key && key.startsWith(LEGACY_PREFIX)) keys.push(key);
        }
        for (const key of keys) {
            const record = parse(window.localStorage.getItem(key));
            if (record) found.push({ hash: key.slice(LEGACY_PREFIX.length), progress: record });
            window.localStorage.removeItem(key);
        }
    } catch {
        /* blocked storage: nothing to move */
    }
    return found;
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
    const done = [...new Set([...(existing?.done ?? []), stage])].sort();
    const next = withTogether(
        {
            v: 1,
            term: existing?.term ?? term,
            done,
            current: currentStage(done),
            updated: Date.now(),
        },
        stages(existing?.together),
    );
    memory.set(hash, next);
    // The panel and the bar re-read; PlanSync saves it and tells the server.
    emit({ hash, term: next.term, stage });
    return next;
}

/**
 * The player says they played this stage together with someone. Also marks
 * the stage done (playing it together is playing it). Idempotent.
 */
export function markStageTogether(hash: string, term: string, stage: number): PlanProgress | null {
    if (typeof window === 'undefined' || !isStage(stage)) return null;
    const existing = loadProgress(hash);
    const done = stages([...(existing?.done ?? []), stage]);
    const next = withTogether(
        {
            v: 1,
            term: existing?.term ?? term,
            done,
            current: currentStage(done),
            updated: Date.now(),
        },
        stages([...(existing?.together ?? []), stage]),
    );
    memory.set(hash, next);
    emit({ hash, term: next.term, stage, together: true });
    return next;
}

/** Convenience for the panel: has this stage been completed? */
export function isDone(progress: PlanProgress | null, stage: number): boolean {
    return !!progress && progress.done.includes(stage);
}

/** Every plan record of the current player, newest first (badges, design S8). */
export function loadAllProgress(): Array<{ hash: string; progress: PlanProgress }> {
    if (typeof window === 'undefined') return [];
    return [...memory.entries()]
        .map(([hash, progress]) => ({ hash, progress }))
        .sort((a, b) => b.progress.updated - a.progress.updated);
}
