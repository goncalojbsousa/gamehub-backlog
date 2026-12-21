/**
 * What the corner button (chip-ship.tsx, in the page's first load) hands to
 * the game (ship-play.tsx, loaded on the first touch). The button records the
 * finger from the very first touch, so a pull that starts before the game has
 * loaded is not lost. Types and constants only: nothing here adds weight.
 */

export interface ShipGesture {
    /** The pointer being followed, or null. */
    id: number | null;
    /** Where the finger went down and where it is now (client px). */
    sx: number;
    sy: number;
    x: number;
    y: number;
    /** The finger was lifted (or the pull was cancelled by the browser). */
    up: boolean;
    cancelled: boolean;
    /** Keys pressed on the ship, waiting for the game. */
    keys: string[];
    /** The ship is out at its aiming spot (it rests in the corner). */
    out: boolean;
    /** The finger went down while the ship was already out (a tap then is a cancel, not a call). */
    wasOut: boolean;
    /**
     * Slide the ship out to its aiming spot or back to the corner: `base` (set by the button) only
     * moves it; `slide` is `base` until the game loads, which wraps it with the rest timer.
     */
    base: (out: boolean) => void;
    slide: (out: boolean) => void;
    /** Set by the game once it has loaded: called after every change above. */
    listener: (() => void) | null;
}

export const newGesture = (): ShipGesture => {
    const g: ShipGesture = { id: null, sx: 0, sy: 0, x: 0, y: 0, up: false, cancelled: false, keys: [], out: false, wasOut: false, base: () => {}, slide: (out) => g.base(out), listener: null };
    return g;
};

/**
 * Where the ship slides to while aiming, from its resting spot in the corner
 * (px right and up). The same numbers are in globals.css (--ship-out-x/y):
 * from there a thumb has room for a full pull left and down (aim.ts PULL_MAX).
 */
export const SHIP_OUT = { x: 48, y: 64 };
/** Back to the corner after this long with nothing happening. */
export const SHIP_REST_MS = 4000;

/** localStorage: 'closed' once the player tucked the ship away, 'open' once they brought it back. */
export const CHIP_SHIP_KEY = 'g9k:chip-ship';

/**
 * Set on <html> while the ship is busy (aiming, a star in flight, the result
 * open). Chip's snow plow (src/components/home/snow-plow/show.ts) waits while
 * it is set and stops its round on SHIP_EVENT: the two never run together.
 */
export const SHIP_BUSY_ATTR = 'data-chip-ship';
export const SHIP_EVENT = 'g9k:chip-ship';

/** Keys the ship answers to (the rest are left to the page). + / − and PageUp / PageDown change how far the star flies. */
export const SHIP_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' ', 'Escape', '+', '=', '-', 'PageUp', 'PageDown'];
