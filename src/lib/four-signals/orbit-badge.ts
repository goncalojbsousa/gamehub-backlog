/**
 * "Bốn tín hiệu" · chapter 4 (Bùng nổ công nghệ) is the "Tuần lễ Ba Vật Thể" week, built in another
 * branch (claude/three-body-week): the event page /events/tuan-le-ba-vat-the, the lab
 * /journey/system/lab and the badge "Nhà quỹ đạo". The fourth word is decoded once a player has
 * that badge. This file is the one place that reads it.
 *
 * TODO(three-body-week): replace the body of `hasOrbitBadge` with the week's own read, e.g.
 *     return (await orbitBadgeOf(playerId)) !== null;
 * keeping the signature. Until then it answers `null` ("not available yet"): the page shows the
 * chapter as "đang chuẩn bị", nothing is decoded, and tests/player/four-signals.test.ts skips the
 * chapter 4 check with this reason.
 */

/** The badge id the week uses for "Nhà quỹ đạo" (src/lib/player/badges.ts DataBadgeId, once added). */
export const ORBIT_BADGE_ID = 'orbitKeeper';

/** Whether the week's code is plugged in. */
export const ORBIT_BADGE_READY = false;

/** True once the player has "Nhà quỹ đạo"; null while the week's code is not plugged in. */
export async function hasOrbitBadge(playerId: string): Promise<boolean | null> {
    void playerId;
    return ORBIT_BADGE_READY ? false : null;
}

/** The same for many players (a group's members): the ids that have it, or null when not plugged in. */
export async function orbitBadgeHolders(playerIds: readonly string[]): Promise<Set<string> | null> {
    if (!ORBIT_BADGE_READY) return null;
    const out = new Set<string>();
    for (const id of playerIds) if (await hasOrbitBadge(id)) out.add(id);
    return out;
}
