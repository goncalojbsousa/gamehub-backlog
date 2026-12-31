/**
 * Data badges (B4): recomputed from the player's numbers on every read, never
 * stored as an "unlocked" flag, so a merge or a recount can never leave a badge
 * the data does not support. Cosmetic only: no badge gives XP or an advantage.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md B4.
 */

import type { TranslationKey } from '@/src/constants/translations';

export interface BadgeStats {
    /** Different games played (PlayerGameStat rows). */
    gamesPlayed: number;
    /** Longest streak ever (days). */
    longestStreak: number;
    /** PERSONAL_BEST awards in the ledger. */
    personalBests: number;
    /** Invitees of the player's links that reached QUALIFIED. */
    qualifiedReferrals: number;
    /** C5: challenge days done in Giáng Sinh 2026; absent before the event starts. */
    christmas2026Days?: number;
    /** C5: challenge days done in Tết 2027; absent before the event starts. */
    tet2027Days?: number;
    /** A2 · "Tôi đã ở đó": astronomy moments the player was at (3D scene open within ±10 minutes). */
    astroMoments?: number;
    /** "Mùa Giáng Sinh": chapters done (0..3); absent before the event starts. */
    loveSeasonChapters?: number;
    /** Phòng thí nghiệm quỹ đạo: badge steps done of the two (LAB, LIGHT, 03–10/01/2027); absent before 03/01/2027. */
    threeBodySteps?: number;
    /** Nuôi Chip (doc 45): different days with Chip care (TrackEvent chip_care); no XP. */
    chipCareDays?: number;
    /** Doc 70 · "Đi chợ Jam9K Tết": different Tết jam games finished once (30/01–12/02/2027); absent before 30/01/2027. */
    jamTet2027Games?: number;
    /** Doc 73 · the same for the Christmas jam (08–18/01/2027); absent before 08/01/2027. */
    jamChristmas2026Games?: number;
}

export type DataBadgeId = 'explorer' | 'persistent' | 'recorder' | 'guide' | 'christmas2026' | 'tet2027' | 'astroThere' | 'orbitKeeper' | 'loveSeason' | 'chipFriend' | 'jamMarket' | 'jamMarketXmas';

export interface DataBadge {
    id: DataBadgeId;
    nameKey: TranslationKey;
    descKey: TranslationKey;
    tiers: readonly number[];
    value: number;
    /** Tiers reached (0 = none). */
    tier: number;
    /** Next threshold, or null once every tier is reached. */
    next: number | null;
}

const DEFS: ReadonlyArray<{ id: DataBadgeId; tiers: readonly number[]; metric: keyof BadgeStats }> = [
    { id: 'explorer', tiers: [10, 50, 100], metric: 'gamesPlayed' },
    { id: 'persistent', tiers: [7, 30, 100], metric: 'longestStreak' },
    { id: 'recorder', tiers: [20], metric: 'personalBests' },
    { id: 'guide', tiers: [3], metric: 'qualifiedReferrals' },
    // Seasonal (C5): listed only once the server sends its number.
    { id: 'christmas2026', tiers: [10], metric: 'christmas2026Days' },
    { id: 'tet2027', tiers: [10], metric: 'tet2027Days' },
    // A2: anyone who keeps the appointment gets it; listed once the server sends its number.
    { id: 'astroThere', tiers: [1, 3, 10], metric: 'astroMoments' },
    // "Nhà quỹ đạo": both steps of the orbit lab (03–10/01/2027); anyone who does them gets it.
    { id: 'orbitKeeper', tiers: [2], metric: 'threeBodySteps' },
    // "Mùa Giáng Sinh": the three chapters; listed once the event has started.
    { id: 'loveSeason', tiers: [3], metric: 'loveSeasonChapters' },
    // "Bạn thân của Chip" (doc 45): care on 7 different days, not in a row; then 30.
    { id: 'chipFriend', tiers: [7, 30], metric: 'chipCareDays' },
    // "Đi chợ Jam9K Tết" (doc 70): one round in 5 different jam games. No streak, no countdown, no prize.
    { id: 'jamMarketXmas', tiers: [5], metric: 'jamChristmas2026Games' },
    { id: 'jamMarket', tiers: [5], metric: 'jamTet2027Games' },
];

export function computeDataBadges(stats: BadgeStats): DataBadge[] {
    return DEFS.filter(({ metric }) => stats[metric] !== undefined).map(({ id, tiers, metric }) => {
        const value = Math.max(0, stats[metric] ?? 0);
        const tier = tiers.filter((t) => value >= t).length;
        return {
            id,
            nameKey: `badge.${id}.name` as TranslationKey,
            descKey: `badge.${id}.desc` as TranslationKey,
            tiers,
            value,
            tier,
            next: tier < tiers.length ? tiers[tier] : null,
        };
    });
}

/**
 * The order of the badge wall: under way (the closest to its next star first), then the ones with every star, then
 * the ones not started, each in the order of DEFS. A player reads first what one more round can finish.
 */
export function nearestFirst(badges: readonly DataBadge[]): DataBadge[] {
    const rank = (b: DataBadge) => (b.next === null ? 1 : b.value > 0 ? 2 + b.value / b.next : 0);
    return [...badges].sort((a, b) => rank(b) - rank(a));
}
