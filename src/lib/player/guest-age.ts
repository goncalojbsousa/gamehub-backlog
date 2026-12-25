/**
 * D3b · Hỏi tuổi khách (docs/nghiep-vu/50-hoi-tuoi-khach.md).
 *
 * A guest may tell their age band once they have played a while, so an
 * under-18 guest gets the same play limits as an under-18 account (Nghị định
 * 147/2024). The band lives in this device's localStorage only:
 *  - it is never sent to the server, never put in a tracking event or the
 *    IndexedDB outbox, never read by any API;
 *  - this module has no network code; tests/player/guest-age.test.ts checks
 *    that, and that only the files in GUEST_AGE_READERS import it.
 *
 * When to ask (all on the device, all at a break, never before or during a round):
 *  - first time: on a result card, once the guest's total play here is ≥ 10 minutes;
 *  - after "Đóng" or "Không muốn nói": not again that day; again ≥ 24 hours
 *    later, on the result card of that day's first round; 3 times in all;
 *  - after that only the menu entry "Tuổi của bạn".
 */

import { vnDay } from './ids';

export const GUEST_AGE_BANDS = ['under13', '13-15', '16-17', '18+'] as const;
export type GuestAgeBand = (typeof GUEST_AGE_BANDS)[number];

/** localStorage key. Device only. */
export const GUEST_AGE_KEY = 'game9k.guestAge.v1';
/** Same-tab change signal (the `storage` event only reaches other tabs). */
export const GUEST_AGE_EVENT = 'game9k:guest-age';

/** First ask: total play time of the guest on this device. */
export const GUEST_AGE_FIRST_ASK_MS = 10 * 60_000;
/** Ask again at least this long after the last ask. */
export const GUEST_AGE_ASK_AGAIN_MS = 24 * 60 * 60_000;
/** Asks in all, the first one included. */
export const GUEST_AGE_MAX_ASKS = 3;

export interface GuestAgeState {
    band: GuestAgeBand | null;
    /** Times the question was shown on a result card. */
    asks: number;
    /** When it was last shown on a result card (ms). */
    lastAskedAt: number | null;
}

export const EMPTY_GUEST_AGE: GuestAgeState = { band: null, asks: 0, lastAskedAt: null };

export function isGuestAgeBand(value: unknown): value is GuestAgeBand {
    return typeof value === 'string' && (GUEST_AGE_BANDS as readonly string[]).includes(value);
}

/** Under 18 by the guest's own answer. */
export function bandIsMinor(band: GuestAgeBand | null | undefined): boolean {
    return band === 'under13' || band === '13-15' || band === '16-17';
}

/**
 * The age used against a game's age label, on the safe side (the band's
 * youngest age that matters): under 13 is below every 12+ game.
 */
export function bandAge(band: GuestAgeBand): number {
    switch (band) {
        case 'under13':
            return 11;
        case '13-15':
            return 13;
        case '16-17':
            return 16;
        default:
            return 18;
    }
}

/**
 * Chip hoa tiêu's age cap (knownAge's second argument): an under-18 band as an
 * age on the safe side; 18+ or no answer gives null, so the general shelf holds.
 */
export function guestAgeForNavigator(band: GuestAgeBand | null | undefined): number | null {
    return band && bandIsMinor(band) ? bandAge(band) : null;
}

/** Anything unreadable counts as "never asked". */
export function parseGuestAge(raw: string | null | undefined): GuestAgeState {
    if (!raw) return { ...EMPTY_GUEST_AGE };
    try {
        const v = JSON.parse(raw) as Partial<GuestAgeState> | null;
        if (!v || typeof v !== 'object') return { ...EMPTY_GUEST_AGE };
        const asks = typeof v.asks === 'number' && Number.isFinite(v.asks) ? Math.max(0, Math.min(GUEST_AGE_MAX_ASKS, Math.floor(v.asks))) : 0;
        const lastAskedAt = typeof v.lastAskedAt === 'number' && Number.isFinite(v.lastAskedAt) ? v.lastAskedAt : null;
        return { band: isGuestAgeBand(v.band) ? v.band : null, asks, lastAskedAt };
    } catch {
        return { ...EMPTY_GUEST_AGE };
    }
}

export interface AskInput {
    /** Not signed in (guest or private-mode visitor). Accounts use the D3 birth-year sheet. */
    isGuest: boolean;
    /** All play time of this guest on this device (ms). */
    totalPlayMs: number;
    /** Rounds finished today on this device, this one included. */
    roundsToday: number;
    now: number;
}

/** Called only when a round has just ended (the result card), never mid-round. */
export function guestAgeAskDue(input: AskInput, state: GuestAgeState): boolean {
    if (!input.isGuest || state.band !== null) return false;
    if (state.asks >= GUEST_AGE_MAX_ASKS) return false;
    if (state.asks === 0 || state.lastAskedAt === null) return input.totalPlayMs >= GUEST_AGE_FIRST_ASK_MS;
    if (input.now - state.lastAskedAt < GUEST_AGE_ASK_AGAIN_MS) return false;
    if (vnDay(new Date(input.now)) === vnDay(new Date(state.lastAskedAt))) return false;
    // At the break after the day's first round only: not in the middle of a long evening.
    return input.roundsToday === 1;
}

export function markAsked(state: GuestAgeState, now: number): GuestAgeState {
    return { ...state, asks: Math.min(GUEST_AGE_MAX_ASKS, state.asks + 1), lastAskedAt: now };
}

/** `null`: "Không muốn nói" from the menu clears an earlier answer. */
export function withBand(state: GuestAgeState, band: GuestAgeBand | null): GuestAgeState {
    return { ...state, band };
}

// ─── Device storage (localStorage only) ─────────────────────────────────────

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStore(): KeyValueStore | null {
    try {
        return typeof window === 'undefined' ? null : window.localStorage;
    } catch {
        return null; // storage blocked (some in-app browsers, private mode)
    }
}

export function readGuestAge(store: KeyValueStore | null = defaultStore()): GuestAgeState {
    try {
        return parseGuestAge(store?.getItem(GUEST_AGE_KEY));
    } catch {
        return { ...EMPTY_GUEST_AGE };
    }
}

export function writeGuestAge(state: GuestAgeState, store: KeyValueStore | null = defaultStore()): void {
    try {
        store?.setItem(GUEST_AGE_KEY, JSON.stringify(state));
    } catch {
        /* full or blocked: the guest is simply asked again later */
    }
    if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        try {
            window.dispatchEvent(new Event(GUEST_AGE_EVENT));
        } catch {
            /* very old browsers */
        }
    }
}
