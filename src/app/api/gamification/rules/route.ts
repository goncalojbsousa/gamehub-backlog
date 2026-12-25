import { NextResponse } from 'next/server';
import {
    EVENT_RULES,
    MAX_HP,
    HP_REGEN_MINUTES,
    HP_IDLE_DECAY_PER_DAY,
    ABANDON_MIN_DWELL_SECONDS,
    THINKING_CATEGORIES,
    PARTICIPATION_POINTS_PER_GAME_DAY,
    PARTICIPATION_DAILY_CAP,
    LEVEL_FLOORS,
    levelForXp,
    xpForLevel,
} from '@/src/lib/gamification/rules';

/**
 * GET /api/gamification/rules
 *
 * The public, read-only rule book: what each event is worth, the caps, the HP
 * constants and the level curve. No session required — this is what makes the
 * XP/HP layer usable "as a service" rather than a black box, and it is the one
 * place the numbers are documented for anyone reading the network tab.
 */
export async function GET() {
    return NextResponse.json({
        rules: Object.values(EVENT_RULES),
        hp: {
            max: MAX_HP,
            regenMinutes: HP_REGEN_MINUTES,
            idleDecayPerDay: HP_IDLE_DECAY_PER_DAY,
            abandonMinDwellSeconds: ABANDON_MIN_DWELL_SECONDS,
            floor: 0,
            blocksLibraryUse: false,
        },
        level: {
            // Nine levels, each paired with a title (i18n key level.title.<n>).
            formula: 'highest n with totalXp >= floors[n - 1]',
            floors: LEVEL_FLOORS,
            xpForLevel: LEVEL_FLOORS.map((_, i) => ({
                level: i + 1,
                xp: xpForLevel(i + 1),
                titleKey: `level.title.${i + 1}`,
            })),
            example: { totalXp: 100, level: levelForXp(100) },
        },
        thinkingCategories: Array.from(THINKING_CATEGORIES),
        family: {
            participationPointsPerGameDay: PARTICIPATION_POINTS_PER_GAME_DAY,
            participationDailyCap: PARTICIPATION_DAILY_CAP,
            completionPointsImplemented: false,
        },
    });
}
