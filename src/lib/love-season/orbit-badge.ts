/**
 * "Mùa Giáng Sinh" · chapter 3 (Theo ngôi sao) links to the orbit lab /journey/system/lab and its
 * badge "Nhà quỹ đạo" (the lab's server code in src/lib/astro). This file is the one place the event
 * reads that badge. The badge is shown next to a player's chapter 3 as an extra; it is NOT needed to
 * complete the chapter (5 of 8 days of "3 tin, 1 tin sai" is).
 */

import { hasOrbitKeeperBadge } from '@/src/lib/astro/three-body-server';

/** The badge id the lab uses for "Nhà quỹ đạo" (src/lib/player/badges.ts DataBadgeId). */
export const ORBIT_BADGE_ID = 'orbitKeeper';

/** The lab's code is plugged in. */
export const ORBIT_BADGE_READY = true;

/** True once the player has "Nhà quỹ đạo"; false before the lab's migration is applied. */
export async function hasOrbitBadge(playerId: string): Promise<boolean> {
    return hasOrbitKeeperBadge(playerId).catch(() => false);
}
