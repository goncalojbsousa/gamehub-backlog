/**
 * "Bốn tín hiệu" · chapter 4 (Bùng nổ công nghệ) is the "Tuần lễ Ba Vật Thể" week (branch
 * claude/three-body-week): the event page /events/tuan-le-ba-vat-the, the lab /journey/system/lab
 * and the badge "Nhà quỹ đạo". The fourth word is decoded once a player has that badge. This file
 * is the one place the campaign reads it (same signature as on claude/four-signals).
 *
 * "Nhà quỹ đạo" = all four missions of the week (LAB, LIGHT, FERMI, COMET), "ThreeBodyStep" rows
 * the database only accepts from 11 to 17/01/2027 (Vietnam time). See docs/nghiep-vu/27, mục 6.
 */

import { hasOrbitKeeper, orbitKeepers } from '@/src/lib/astro/three-body-server';

/** The badge id the week uses for "Nhà quỹ đạo" (src/lib/player/badges.ts DataBadgeId). */
export const ORBIT_BADGE_ID = 'orbitKeeper';

/** Whether the week's code is plugged in. */
export const ORBIT_BADGE_READY = true;

/** True once the player has "Nhà quỹ đạo"; null while the week's code is not plugged in. */
export async function hasOrbitBadge(playerId: string): Promise<boolean | null> {
    if (!ORBIT_BADGE_READY) return null;
    return hasOrbitKeeper(playerId).catch(() => false);
}

/** The same for many players (a group's members): the ids that have it, or null when not plugged in. */
export async function orbitBadgeHolders(playerIds: readonly string[]): Promise<Set<string> | null> {
    if (!ORBIT_BADGE_READY) return null;
    return orbitKeepers(playerIds);
}
