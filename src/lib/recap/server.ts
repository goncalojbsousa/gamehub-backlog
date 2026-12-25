/**
 * B5 · Weekly and yearly recap from the synced tables. Read-only; days and
 * weeks follow the Vietnam calendar like the rest of Phase 1.
 */

import { prisma } from '@/src/lib/prisma';
import { shareNickname } from '@/src/lib/auth/public-username';
import { isMinor } from '@/src/lib/player/age';
import { vnDay } from '@/src/lib/player/ids';
import { liveStreak } from '@/src/lib/player/streak';
import { gameLookup } from '@/src/lib/catalog/studio';
import { addDays, type WeekRecap, type YearRecap, type YearRecapPublic } from '@/src/lib/recap/window';

const asDate = (day: string) => new Date(`${day}T00:00:00.000Z`);
/** Start of a Vietnam calendar day as an instant. */
const vnStart = (day: string) => new Date(`${day}T00:00:00+07:00`);
/** Title of any game ever played, built-in or studio. */
async function titleOf(slug: string): Promise<string> {
    return (await gameLookup()).getAny(slug)?.title ?? slug;
}

export async function weekRecap(ids: string[], weekStart: string): Promise<WeekRecap> {
    const weekEnd = addDays(weekStart, 6);
    const prevWeek = addDays(weekStart, -7);
    const [days, xp, skills, progress] = await Promise.all([
        prisma.playerGameDay.findMany({
            where: { playerId: { in: ids }, day: { gte: asDate(weekStart), lte: asDate(weekEnd) } },
            select: { gameSlug: true, day: true, rounds: true, playMs: true },
        }),
        prisma.xpLedgerEntry.groupBy({
            by: ['eventType'],
            where: {
                playerId: { in: ids },
                eventType: { in: ['PERSONAL_BEST', 'NEW_GAME_TRIED'] },
                createdAt: { gte: vnStart(weekStart), lt: vnStart(addDays(weekEnd, 1)) },
            },
            _count: { _all: true },
        }),
        prisma.playerSkillSnapshot.findMany({
            where: { playerId: { in: ids }, weekStart: { in: [asDate(prevWeek), asDate(weekStart)] } },
            select: { skill: true, weekStart: true, score: true, samples: true },
        }),
        prisma.playerProgress.findMany({ where: { playerId: { in: ids } }, select: { currentStreak: true, lastActiveDay: true } }),
    ]);

    const perGame = new Map<string, number>();
    const dayset = new Set<string>();
    let rounds = 0;
    let ms = 0;
    for (const d of days) {
        rounds += d.rounds;
        ms += Number(d.playMs);
        perGame.set(d.gameSlug, (perGame.get(d.gameSlug) ?? 0) + Number(d.playMs) + d.rounds * 1000);
        if (d.rounds > 0 || d.playMs > BigInt(0)) dayset.add(d.day.toISOString().slice(0, 10));
    }
    const top = [...perGame.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];

    const score = new Map<string, number>();
    for (const s of skills) {
        const key = `${s.skill}|${s.weekStart.toISOString().slice(0, 10)}`;
        score.set(key, Math.max(score.get(key) ?? -1, s.score));
    }
    let improvedSkill: WeekRecap['improvedSkill'] = null;
    for (const s of new Set(skills.map((r) => r.skill))) {
        const now = score.get(`${s}|${weekStart}`);
        const before = score.get(`${s}|${prevWeek}`);
        if (now === undefined || before === undefined) continue;
        const delta = now - before;
        if (delta > 0 && (!improvedSkill || delta > improvedSkill.delta)) improvedSkill = { skill: s, delta };
    }

    const count = (type: string) => xp.find((r) => r.eventType === type)?._count._all ?? 0;
    return {
        weekStart,
        weekEnd,
        rounds,
        minutes: Math.round(ms / 60_000),
        daysPlayed: dayset.size,
        topGame: top ? { slug: top[0], title: await titleOf(top[0]) } : null,
        newRecords: count('PERSONAL_BEST'),
        newGames: count('NEW_GAME_TRIED'),
        improvedSkill,
        streak: Math.max(0, ...progress.map((p) => liveStreak(p.currentStreak, p.lastActiveDay, vnDay()))),
    };
}

export async function yearRecap(ids: string[], year: number): Promise<YearRecap> {
    const from = `${year}-01-01`;
    const to = `${year}-12-31`;
    const [perGame, perDay, records, progress, skills] = await Promise.all([
        prisma.playerGameDay.groupBy({
            by: ['gameSlug'],
            where: { playerId: { in: ids }, day: { gte: asDate(from), lte: asDate(to) } },
            _sum: { rounds: true, playMs: true },
        }),
        prisma.playerGameDay.groupBy({
            by: ['day'],
            where: { playerId: { in: ids }, day: { gte: asDate(from), lte: asDate(to) } },
        }),
        prisma.xpLedgerEntry.count({
            where: { playerId: { in: ids }, eventType: 'PERSONAL_BEST', createdAt: { gte: vnStart(from), lt: vnStart(`${year + 1}-01-01`) } },
        }),
        prisma.playerProgress.findMany({ where: { playerId: { in: ids } }, select: { longestStreak: true } }),
        prisma.playerSkillSnapshot.groupBy({
            by: ['skill'],
            where: { playerId: { in: ids }, weekStart: { gte: asDate(from), lte: asDate(to) } },
            _avg: { score: true },
            _count: { _all: true },
        }),
    ]);

    let rounds = 0;
    let ms = 0;
    for (const g of perGame) {
        rounds += g._sum.rounds ?? 0;
        ms += Number(g._sum.playMs ?? 0);
    }
    const games = await gameLookup();
    const topGames = [...perGame]
        .sort((a, b) => Number(b._sum.playMs ?? 0) - Number(a._sum.playMs ?? 0) || (b._sum.rounds ?? 0) - (a._sum.rounds ?? 0))
        .slice(0, 3)
        .map((g) => ({ slug: g.gameSlug, title: games.getAny(g.gameSlug)?.title ?? g.gameSlug }));
    // The skill with the best average over weeks scored at least 3 times.
    const topSkill =
        [...skills]
            .filter((s) => s._count._all >= 3)
            .sort((a, b) => (b._avg.score ?? 0) - (a._avg.score ?? 0))[0]?.skill ?? null;

    return {
        year,
        rounds,
        minutes: Math.round(ms / 60_000),
        gamesPlayed: perGame.length,
        daysPlayed: perDay.length,
        newRecords: records,
        longestStreak: Math.max(0, ...progress.map((p) => p.longestStreak)),
        topGames,
        topSkill,
    };
}

export function publicYear(recap: YearRecap): YearRecapPublic {
    const { minutes: _minutes, ...rest } = recap;
    void _minutes;
    return rest;
}

/** Under 18 the year stays with its owner: no public link, no picture (owner 25/12/2026, doc 136 mục 3). */
export async function recapStaysPrivate(playerId: string): Promise<boolean> {
    const p = await prisma.player.findUnique({ where: { id: playerId }, select: { user: { select: { birthYear: true } } } });
    return isMinor(p?.user?.birthYear);
}

/** The creator's public year for a RECAP link (its score holds the year); null once the creator is known to be under 18. */
export async function recapForShare(code: string): Promise<{ recap: YearRecapPublic; nickname: string | null } | null> {
    const link = await prisma.shareLink.findUnique({
        where: { code },
        select: { kind: true, score: true, creator: { select: { id: true, userId: true, user: { select: { username: true, name: true, birthYear: true } } } } },
    });
    if (!link || link.kind !== 'RECAP' || link.score === null || isMinor(link.creator.user?.birthYear)) return null;
    const year = Number(link.score);
    const ids = link.creator.userId
        ? (await prisma.player.findMany({ where: { userId: link.creator.userId }, select: { id: true } })).map((p) => p.id)
        : [link.creator.id];
    return { recap: publicYear(await yearRecap(ids, year)), nickname: shareNickname(link.creator.user) };
}
