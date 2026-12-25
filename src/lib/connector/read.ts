/**
 * What the connector reads (docs/nghiep-vu/138 mục 6.4). Reads only: nothing here awards XP,
 * syncs a journey or changes an outfit. The answers hold numbers, item ids and Game9K's own
 * level titles: no name, player id, game, play time or streak. A widget may be seen on a
 * locked phone, so nothing here may ever say who the player is.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { translations } from '@/src/constants/translations';
import type { LocaleCode } from '@/src/constants/locales';
import { SNOW_PLOW_GAME } from '@/src/lib/chip-items/catalog';
import { factsFrom } from '@/src/lib/chip-items/facts';
import { LOADOUT_EVENT, cleanLoadout, ownedIds } from '@/src/lib/chip-items/unlock';
import { MAX_LEVEL, RULE_BOOK, levelForXp, levelProgress, levelTitleKey, xpForLevel } from '@/src/lib/gamification/rules';
import { playerJourneyXp } from '@/src/lib/journey/server';
import { viewJourney } from '@/src/lib/journey/stages';
import { badgeStats, progressSnapshot } from '@/src/lib/player/store';
import { vnDay } from '@/src/lib/player/ids';

const count = z.number().int().min(0);
const slot = z.strictObject({ xpEach: count, earned: count, cap: count });

export const xpTodayShape = z.strictObject({
    day: z.string().describe('Calendar day in Vietnam, YYYY-MM-DD'),
    timeZone: z.literal('Asia/Ho_Chi_Minh'),
    resetsAt: z.string().describe('When the daily caps start again (ISO 8601, UTC)'),
    asOf: z.string().describe('When these numbers were read (ISO 8601, UTC)'),
    dailyChallenge: z.strictObject({ done: z.boolean(), xp: count }),
    newGame: slot.describe('Trying a game for the first time'),
    personalBest: slot.describe('Beating a personal best'),
    roundFinished: slot.describe('Finishing a round'),
    xpFromThese: count.describe('XP earned today from these four kinds only'),
});
export type XpToday = z.infer<typeof xpTodayShape>;

export const levelShape = z.strictObject({
    totalXp: count,
    level: count,
    maxLevel: count,
    title: z.string(),
    levelXp: count.describe('XP at which this level started'),
    nextLevelXp: count.nullable().describe('XP at which the next level starts; null at the last level'),
    percent: count.describe('Progress to the next level, 0 to 100'),
});
export type LevelInfo = z.infer<typeof levelShape>;

const item = z.string().nullable();
export const chipOutfitShape = z.strictObject({
    outfit: z.strictObject({ vehicle: item, head: item, face: item, neck: item, back: item, paint: item, decal: item }),
});
export type ChipOutfit = z.infer<typeof chipOutfitShape>;

const rule = (type: string) => {
    const r = RULE_BOOK.find((x) => x.type === type)!;
    return { xpEach: r.xp, cap: r.dailyCap! };
};

export async function xpToday(playerId: string, now = new Date()): Promise<XpToday> {
    const day = vnDay(now);
    const utcDay = new Date(`${day}T00:00:00Z`);
    const [rows, today] = await Promise.all([
        // For these four kinds "utcDay" holds the Vietnam day (app_private.ingest_events).
        prisma.xpLedgerEntry.groupBy({
            by: ['eventType'],
            where: { playerId, utcDay, xp: { gt: 0 }, eventType: { in: ['DAILY_CHALLENGE_DONE', 'NEW_GAME_TRIED', 'PERSONAL_BEST', 'ROUND_FINISHED'] } },
            _count: true,
        }),
        prisma.playerDay.findUnique({ where: { playerId_day: { playerId, day: utcDay } }, select: { challengeDoneAt: true } }),
    ]);
    // Merging a guest into the account can leave more rows than the cap: never show more than it.
    const slotOf = (type: string) => {
        const { xpEach, cap } = rule(type);
        return { xpEach, earned: Math.min(cap, rows.find((r) => r.eventType === type)?._count ?? 0), cap };
    };
    const challenge = slotOf('DAILY_CHALLENGE_DONE');
    const newGame = slotOf('NEW_GAME_TRIED'), personalBest = slotOf('PERSONAL_BEST'), roundFinished = slotOf('ROUND_FINISHED');
    return {
        day,
        timeZone: 'Asia/Ho_Chi_Minh',
        resetsAt: new Date(utcDay.getTime() + 17 * 3_600_000).toISOString(),
        asOf: now.toISOString(),
        dailyChallenge: { done: Boolean(today?.challengeDoneAt) || challenge.earned > 0, xp: challenge.earned * challenge.xpEach },
        newGame,
        personalBest,
        roundFinished,
        xpFromThese: [challenge, newGame, personalBest, roundFinished].reduce((sum, s) => sum + s.earned * s.xpEach, 0),
    };
}

export async function levelInfo(playerId: string, lang: LocaleCode): Promise<LevelInfo> {
    const progress = await prisma.playerProgress.findUnique({ where: { playerId }, select: { totalXp: true } });
    const totalXp = progress?.totalXp ?? 0;
    const level = levelForXp(totalXp);
    return {
        totalXp,
        level,
        maxLevel: MAX_LEVEL,
        title: translations[lang][levelTitleKey(level)],
        levelXp: xpForLevel(level),
        nextLevelXp: level >= MAX_LEVEL ? null : xpForLevel(level + 1),
        percent: Math.floor(levelProgress(totalXp).progress * 100),
    };
}

/** The last outfit the device sent, without anything the player's numbers do not support (doc 44 §4.4). */
export async function chipOutfit(playerId: string, now = new Date()): Promise<ChipOutfit> {
    const [event, snapshot, stats, journeyXp, stages, plow] = await Promise.all([
        prisma.trackEvent.findFirst({ where: { playerId, name: LOADOUT_EVENT }, orderBy: { occurredAt: 'desc' }, select: { props: true } }),
        progressSnapshot(playerId),
        badgeStats(playerId),
        playerJourneyXp(playerId),
        prisma.journeyStage.findMany({ where: { playerId }, orderBy: { stage: 'asc' } }),
        prisma.playerGameStat.findFirst({ where: { playerId, gameSlug: SNOW_PLOW_GAME }, select: { rounds: true } }),
    ]);
    const facts = factsFrom({ ...snapshot, stats }, viewJourney('PLAYER', journeyXp, 1, stages), { [SNOW_PLOW_GAME]: plow?.rounds ?? 0 }, vnDay(now));
    return { outfit: cleanLoadout(event?.props, ownedIds(facts)) };
}
