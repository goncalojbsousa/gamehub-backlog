/**
 * Vật phẩm của Chip: build the facts an unlock is judged on from what the app already has
 * (GET /api/player/me and GET /api/journey). Pure; no new endpoint and no new table.
 */

import type { ProgressSnapshot } from '@/src/lib/player/types';
import { levelForXp } from '@/src/lib/gamification/rules';
import { asksDone } from '@/src/lib/chip/asks';
import { EMPTY_FACTS, type ItemFacts } from './unlock';

/** The part of /api/journey (or /api/journey/group/[id]) an unlock needs. */
export interface JourneyFacts {
    done: number;
    percent: number;
}

export function factsFrom(
    progress: Pick<ProgressSnapshot, 'totalXp' | 'longestStreak' | 'stats' | 'redeemed'> | null,
    journey: JourneyFacts | null,
    gameRounds: Record<string, number>,
    today: string
): ItemFacts {
    const s = progress?.stats;
    const seasons: Record<string, number> = {};
    if (s?.loveSeasonChapters !== undefined) seasons.loveSeasonChapters = s.loveSeasonChapters;
    if (s?.tet2027Days !== undefined) seasons.tet2027Days = s.tet2027Days;
    const stagesDone = Math.max(0, Math.min(10, journey?.done ?? 0));
    const stagePercent = Math.max(0, Math.min(99, journey?.percent ?? 0));
    return {
        ...EMPTY_FACTS,
        level: levelForXp(progress?.totalXp ?? 0),
        stagesDone,
        stagePercent,
        longestStreak: progress?.longestStreak ?? 0,
        gamesPlayed: s?.gamesPlayed ?? 0,
        personalBests: s?.personalBests ?? 0,
        asksDone: asksDone(s?.challengeDays ?? 0, stagesDone, stagePercent),
        gameRounds,
        seasons,
        today,
        redeemed: new Set(progress?.redeemed ?? []),
    };
}
