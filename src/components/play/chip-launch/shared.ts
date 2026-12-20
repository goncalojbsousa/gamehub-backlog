/**
 * Chip launch: what the shell, the stage, the API and the pages share.
 * No React, no data: safe for server and client alike.
 */

/** One cover above the launch pad, as /api/random-picks sends it. */
export interface LaunchPick {
    id: string;
    title: string;
    /** Already sized for a tile (cardImageUrl). */
    image: string;
    /** playPath(id) */
    href: string;
    /** Its player tracks before consent (EMB-1, src/lib/catalog/minor-blocked.ts). */
    tp?: true;
}

/**
 * /api/random-picks: `games` from the whole pool, `forMinors` without the
 * games marked `tp`. The card takes `forMinors` while html[data-kid] is set:
 * the age band never leaves the device, so the server sends both.
 */
export interface LaunchPicks {
    games: LaunchPick[];
    forMinors: LaunchPick[];
}

/** Covers on the stage at most. */
export const PICKS_SHOWN = 6;

/**
 * localStorage: 'closed' once the player folded the card, 'open' once they
 * opened it. With no choice yet the card starts folded on a phone (narrower
 * than 640px): the owner wants the games, not the card, on the first screen.
 */
export const CHIP_LAUNCH_KEY = 'g9k:chip-launch';

/**
 * Runs before the first paint (an inline <script> in the page): a folded
 * card is folded at once, with no jump when React starts.
 */
export const CHIP_LAUNCH_BOOT = `try{var v=localStorage.getItem(${JSON.stringify(CHIP_LAUNCH_KEY)});if(v==='closed'||(v===null&&matchMedia('(max-width: 639px)').matches))document.documentElement.dataset.chipLaunch='closed'}catch(e){}`;
