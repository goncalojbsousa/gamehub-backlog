/**
 * "Thử game": what the page can tell by itself about a studio's build, from the
 * address, the load time and the Game9K SDK messages (public/g/g9k.js).
 */
import { NOTE_ID_RE } from '@/src/lib/learn/standard';

export interface FrameEvent {
    /** ready / error: SDK 3 (G9K.ready() and an uncaught error's class name). learn: G9K.learn(id), a study note. */
    type: 'round_start' | 'round_end' | 'ready' | 'error' | 'learn';
    /** Milliseconds since the frame was opened. */
    at: number;
    score?: number;
    kind?: string;
    note?: string;
}
export type CheckId = 'https' | 'load' | 'start' | 'end' | 'order' | 'ready' | 'errors';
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
    if (type === 'g9k:ready') return { type: 'ready', at };
    if (type === 'g9k:error') {
        const kind = (data as { kind?: unknown }).kind;
        return { type: 'error', at, kind: typeof kind === 'string' && /^[A-Za-z][A-Za-z0-9_]{0,39}$/.test(kind) ? kind : 'Error' };
    }
    if (type === 'g9k:learn') {
        const { id } = data as { id?: unknown };
        return typeof id === 'string' && NOTE_ID_RE.test(id) ? { type: 'learn', at, note: id } : null;
    }
    return null;
}

export function inspect(url: string, loadMs: number | null, all: FrameEvent[]): Record<CheckId, CheckState> {
    const events = all.filter((e) => e.type === 'round_start' || e.type === 'round_end');
    const starts = events.filter((e) => e.type === 'round_start').length;
    const ends = events.length - starts;
    const inOrder = events.every((e, i) => e.type === (i % 2 === 0 ? 'round_start' : 'round_end'));
    const ready = all.find((e) => e.type === 'ready');
    return {
        https: gameUrl(url) ? 'pass' : 'fail',
        load: loadMs === null ? 'wait' : loadMs <= LOAD_LIMIT_MS ? 'pass' : 'fail',
        start: starts > 0 ? 'pass' : 'wait',
        end: ends > 0 ? 'pass' : 'wait',
        // A start alone proves nothing yet: the order passes only once a round has ended.
        order: events.length === 0 ? 'wait' : !inOrder ? 'fail' : ends > 0 ? 'pass' : 'wait',
        // Load time on the soft launch is the time to G9K.ready(), so it is held to the same 5 s.
        ready: !ready ? 'wait' : ready.at <= LOAD_LIMIT_MS ? 'pass' : 'fail',
        errors: all.some((e) => e.type === 'error') ? 'fail' : loadMs === null ? 'wait' : 'pass',
    };
}
