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
}

/** localStorage: 'closed' once the player folded the card, 'open' after they opened it again. */
export const CHIP_LAUNCH_KEY = 'g9k:chip-launch';

/**
 * Runs before the first paint (an inline <script> in the page): a folded
 * card is folded at once, with no jump when React starts.
 */
export const CHIP_LAUNCH_BOOT = `try{if(localStorage.getItem(${JSON.stringify(CHIP_LAUNCH_KEY)})==='closed')document.documentElement.dataset.chipLaunch='closed'}catch(e){}`;
