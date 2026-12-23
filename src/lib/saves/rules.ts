/**
 * Global game saves (docs/nghiep-vu/100-ban-luu-toan-cuc.md): the shape of a save and the one rule that
 * decides between two copies. The same rule runs on the device (here) and in Postgres
 * (app_private.save_player_game); tests/player/game-saves.test.ts and tools/db-test hold them to the same table.
 *
 * A save is a closed box: the page only hands it back to the same game. The one thing it reads is the key
 * "g9k", written by the SDK when the game says what to show: a level, a score, or that nothing is unfinished. It never counts for a ranking; ranks come from ROUND_END events alone.
 */

/** UTF-8 bytes of the game's JSON. Small enough for a keepalive request (browsers cap those at 64 KB in all). */
export const MAX_SAVE_BYTES = 32_768;
export const MAX_PROGRESS = 2_000_000_000;

export interface SaveCopy {
    /** Names this copy; a new one for every save. */
    rev: string;
    /** The game's own JSON text. */
    state: string;
    /** How far the game says this copy is, or null when it does not say. */
    progress: number | null;
    /** ISO time it was saved. */
    savedAt: string;
}

export interface GameSave extends SaveCopy {
    /** The copy that lost a conflict, or the one from before a restart. Only one is kept. */
    previous: SaveCopy | null;
}

export const copyOf = ({ rev, state, progress, savedAt }: SaveCopy): SaveCopy => ({ rev, state, progress, savedAt });

/** JSON text within the size limit. */
export function goodState(value: unknown): value is string {
    if (typeof value !== 'string' || value.length > MAX_SAVE_BYTES || new TextEncoder().encode(value).length > MAX_SAVE_BYTES) return false;
    try {
        JSON.parse(value);
        return true;
    } catch {
        return false;
    }
}

export const goodProgress = (value: unknown): number | null =>
    typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.min(MAX_PROGRESS, Math.floor(value)) : null;

export interface SaveLabel {
    level: number | null;
    score: number | null;
    /** Nothing to go back to: just begun, or all played. */
    done: boolean;
}
/** What the game lets the page show about a save ("Màn 4 · 1.200 điểm"). Whole numbers only, never words. */
export function labelOf(state: string): SaveLabel {
    let raw: unknown;
    try {
        raw = (JSON.parse(state) as { g9k?: unknown } | null)?.g9k;
    } catch {
        /* no label */
    }
    const said = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    return { level: goodProgress(said.level), score: goodProgress(said.score), done: said.done === true };
}

/** The copy kept is ahead by more than this share: worth a question. */
const FAR_AHEAD = 0.1;
/**
 * Two machines went apart and the copy that stayed is the OLDER one, clearly further: the player may want the
 * newer one. A restart, a lower save and an answer already given all leave the newer copy on top, so only that
 * case looks like this. `mine`: the last copy made on this machine; without one of the two being it, there is no
 * "this machine" to ask about.
 */
export function wentApart(save: GameSave, mine: string | null | undefined): 'current' | 'previous' | null {
    const p = save.previous;
    if (!p || p.progress === null || save.progress === null || Date.parse(p.savedAt) <= Date.parse(save.savedAt)) return null;
    if (save.progress - p.progress <= p.progress * FAR_AHEAD) return null;
    return mine === save.rev ? 'current' : mine === p.rev ? 'previous' : null;
}

/** Two copies that do not come from each other: the further one, or the newer one when the game does not say how far. */
export function beats(a: SaveCopy, b: SaveCopy): boolean {
    if (a.progress !== null && b.progress !== null && a.progress !== b.progress) return a.progress > b.progress;
    return Date.parse(a.savedAt) > Date.parse(b.savedAt);
}

/**
 * `base` is the rev the player was continuing from. When it is the current copy, the new one simply
 * follows it; `keep` (a restart) or a lower progress moves the current copy to `previous`. Otherwise
 * two machines went their own ways: the better copy stays, the other becomes `previous`.
 */
export function mergeSave(current: GameSave | null, next: SaveCopy, base: string | null, keep = false): { save: GameSave; won: boolean } {
    if (!current) return { save: { ...copyOf(next), previous: null }, won: true };
    if (current.rev === next.rev) return { save: current, won: true };
    if (current.previous?.rev === next.rev) return { save: current, won: false };
    if (current.rev === base) {
        const lower = current.progress !== null && next.progress !== null && next.progress < current.progress;
        return { save: { ...copyOf(next), previous: keep || lower ? copyOf(current) : current.previous }, won: true };
    }
    if (current.state === next.state) return { save: current, won: false };
    return beats(next, current)
        ? { save: { ...copyOf(next), previous: copyOf(current) }, won: true }
        : { save: { ...copyOf(current), previous: copyOf(next) }, won: false };
}
