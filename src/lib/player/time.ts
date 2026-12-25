/**
 * D3 · Server view of play time and age (no auth imports; callers resolve the writer).
 *
 * An account's devices all write as its primary player, but older LINKED
 * players can still hold rows, so time is summed over every player of the
 * account. A guest is only ever its own player.
 */

import { prisma } from '@/src/lib/prisma';
import { minAge } from '@/src/data/age-ratings';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { vnDay } from '@/src/lib/player/ids';
import { DAY_LIMIT_MS, isMinor, safeAge, type AgeInfo } from '@/src/lib/player/age';
import type { Writer } from '@/src/lib/player/server';

const asDate = (day: string) => new Date(`${day}T00:00:00.000Z`);

export async function playerIds(writer: Writer): Promise<string[]> {
    if (writer.kind === 'guest') return [writer.playerId];
    const rows = await prisma.player.findMany({ where: { userId: writer.userId }, select: { id: true } });
    const ids = rows.map((r) => r.id);
    return ids.includes(writer.playerId) ? ids : [writer.playerId, ...ids];
}

/** The day limit of these players: the smallest one a parent set while "guided" is on, else the legal 180 minutes. */
async function dayLimit(ids: string[]): Promise<number> {
    const set = await prisma.friendGroupMember.aggregate({
        where: { playerId: { in: ids }, guided: true, dailyMinutes: { not: null }, group: { kind: 'FAMILY' } },
        _min: { dailyMinutes: true },
    });
    return Math.min(DAY_LIMIT_MS, (set._min.dailyMinutes ?? Infinity) * 60_000);
}

/** Age and today's total for GET /api/player/me. Guests: no age, own time. */
export async function ageInfo(writer: Writer): Promise<AgeInfo> {
    const ids = await playerIds(writer);
    const [limit, user, day] = await Promise.all([
        writer.kind === 'account' ? dayLimit(ids) : Promise.resolve(DAY_LIMIT_MS),
        writer.kind === 'account'
            ? prisma.user.findUnique({ where: { id: writer.userId }, select: { birthYear: true } })
            : Promise.resolve(null),
        prisma.playerDay.aggregate({ where: { playerId: { in: ids }, day: asDate(vnDay()) }, _sum: { playMs: true } }),
    ]);
    const birthYear = user?.birthYear ?? null;
    return {
        birthYear,
        minor: isMinor(birthYear),
        needsBirthYear: writer.kind === 'account' && birthYear == null,
        dayMs: Number(day._sum.playMs ?? 0),
        dayLimitMs: limit,
    };
}

export interface TimeReport extends AgeInfo {
    today: { day: string; games: { gameSlug: string; ms: number }[] };
    /** Oldest first, `days` entries ending today; days without play are 0. `games`: that day's time per game, most first. */
    history: { day: string; ms: number; games: { gameSlug: string; ms: number }[] }[];
    /** Today's time in `game`, when asked. */
    gameMs: number | null;
    pendingBirthYear: number | null;
    /** The asked game is for older players than this under-18 account; `requiredAge` says from what age. */
    blockedByAge: boolean;
    requiredAge: number;
}

export async function timeReport(writer: Writer, opts: { game?: string | null; days?: number } = {}): Promise<TimeReport> {
    const days = Math.min(Math.max(opts.days ?? 7, 1), 30);
    const ids = await playerIds(writer);
    const today = vnDay();
    const from = vnDay(new Date(Date.now() - (days - 1) * 86_400_000));
    const [limit, user, perGame, perDay] = await Promise.all([
        writer.kind === 'account' ? dayLimit(ids) : Promise.resolve(DAY_LIMIT_MS),
        writer.kind === 'account'
            ? prisma.user.findUnique({ where: { id: writer.userId }, select: { birthYear: true, birthYearRequested: true } })
            : Promise.resolve(null),
        prisma.playerGameDay.groupBy({
            by: ['day', 'gameSlug'],
            where: { playerId: { in: ids }, day: { gte: asDate(from), lte: asDate(today) } },
            _sum: { playMs: true },
        }),
        prisma.playerDay.groupBy({
            by: ['day'],
            where: { playerId: { in: ids }, day: { gte: asDate(from), lte: asDate(today) } },
            _sum: { playMs: true },
        }),
    ]);
    const byDay = new Map(perDay.map((r) => [r.day.toISOString().slice(0, 10), Number(r._sum.playMs ?? 0)]));
    const gamesByDay = new Map<string, { gameSlug: string; ms: number }[]>();
    for (const r of perGame) {
        const ms = Number(r._sum.playMs ?? 0);
        if (ms <= 0) continue;
        const d = r.day.toISOString().slice(0, 10);
        const list = gamesByDay.get(d) ?? [];
        list.push({ gameSlug: r.gameSlug, ms });
        gamesByDay.set(d, list);
    }
    for (const list of gamesByDay.values()) list.sort((a, b) => b.ms - a.ms);
    const history: TimeReport['history'] = [];
    for (let i = days - 1; i >= 0; i--) {
        const d = vnDay(new Date(Date.now() - i * 86_400_000));
        history.push({ day: d, ms: byDay.get(d) ?? 0, games: gamesByDay.get(d) ?? [] });
    }
    const games = gamesByDay.get(today) ?? [];
    const birthYear = user?.birthYear ?? null;
    const minor = isMinor(birthYear);
    let requiredAge = 0;
    if (minor && opts.game) {
        const [game, row] = await Promise.all([
            findAnyGame(opts.game),
            prisma.gameCuration.findUnique({ where: { gameSlug: opts.game }, select: { ageRating: true } }),
        ]);
        if (game) requiredAge = minAge(game, row?.ageRating);
    }
    return {
        birthYear,
        minor,
        needsBirthYear: writer.kind === 'account' && birthYear == null,
        dayMs: byDay.get(today) ?? 0,
        dayLimitMs: limit,
        today: { day: today, games },
        history,
        gameMs: opts.game ? (games.find((g) => g.gameSlug === opts.game)?.ms ?? 0) : null,
        pendingBirthYear: user?.birthYearRequested ?? null,
        blockedByAge: requiredAge > 0 && birthYear !== null && safeAge(birthYear) < requiredAge,
        requiredAge,
    };
}
