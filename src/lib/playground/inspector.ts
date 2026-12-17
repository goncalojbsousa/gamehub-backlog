/**
 * "Thử game": what the page can tell by itself about a studio's build, from the
 * address, the load time and the Game9K SDK messages (public/g/g9k.js).
 */
export interface FrameEvent {
    type: 'round_start' | 'round_end';
    /** Milliseconds since the frame was opened. */
    at: number;
    score?: number;
}
export type CheckId = 'https' | 'load' | 'start' | 'end' | 'order';
export type CheckState = 'pass' | 'fail' | 'wait';

/** sessionStorage: the last address opened on the tester, for the submit form. */
export const TESTED_KEY = 'g9k.testedUrl';

/** Same limit as the studio guide: 5 seconds. */
export const LOAD_LIMIT_MS = 5_000;

/** An https address, or null. */
export function gameUrl(input: string): string | null {
    try {
        const url = new URL(input.trim());
        return url.protocol === 'https:' && url.hostname.includes('.') && !url.username ? url.toString() : null;
    } catch {
        return null;
    }
}

/** An SDK message, or null for anything else the game may post. */
export function readFrameEvent(data: unknown, at: number): FrameEvent | null {
    if (typeof data !== 'object' || data === null) return null;
    const { type, score } = data as { type?: unknown; score?: unknown };
    if (type === 'g9k:round_start') return { type: 'round_start', at };
    if (type === 'g9k:round_end') return { type: 'round_end', at, ...(Number.isSafeInteger(score) ? { score: score as number } : {}) };
    return null;
}

export function inspect(url: string, loadMs: number | null, events: FrameEvent[]): Record<CheckId, CheckState> {
    const starts = events.filter((e) => e.type === 'round_start').length;
    const ends = events.length - starts;
    const inOrder = events.every((e, i) => e.type === (i % 2 === 0 ? 'round_start' : 'round_end'));
    return {
        https: gameUrl(url) ? 'pass' : 'fail',
        load: loadMs === null ? 'wait' : loadMs <= LOAD_LIMIT_MS ? 'pass' : 'fail',
        start: starts > 0 ? 'pass' : 'wait',
        end: ends > 0 ? 'pass' : 'wait',
        // A start alone proves nothing yet: the order passes only once a round has ended.
        order: events.length === 0 ? 'wait' : !inOrder ? 'fail' : ends > 0 ? 'pass' : 'wait',
    };
}
