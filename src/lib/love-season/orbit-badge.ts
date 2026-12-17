/**
 * "Mùa Yêu Thương" · chapter 3 (Theo ngôi sao) links to the orbit lab /journey/system/lab, built in
 * another branch, with its badge "Nhà quỹ đạo". This file is the one place that reads that badge.
 * The badge is shown next to a player's chapter 3 as an extra; it is NOT needed to complete the
 * chapter (5 of 8 days of "3 tin, 1 tin sai" is).
 *
 * TODO(orbit-lab): when the lab is merged, replace the body of `hasOrbitBadge` with the lab's own
 * read, keeping the signature, and set ORBIT_BADGE_READY. Until then it answers `null` ("not
 * available yet") and the page shows only the link; tests/player/love-season.test.ts skips the
 * badge check with this reason.
 */

/** The badge id the lab uses for "Nhà quỹ đạo" (src/lib/player/badges.ts DataBadgeId, once added). */
export const ORBIT_BADGE_ID = 'orbitKeeper';

/** Whether the lab's code is plugged in. */
export const ORBIT_BADGE_READY = false;

/** True once the player has "Nhà quỹ đạo"; null while the lab's code is not plugged in. */
export async function hasOrbitBadge(playerId: string): Promise<boolean | null> {
    void playerId;
    return ORBIT_BADGE_READY ? false : null;
}
