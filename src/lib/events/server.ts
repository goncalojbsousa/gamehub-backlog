/**
 * C5 · Event reads (server). The calendar comes from the DailyChallenge rows
 * of the event window, the player's results from PlayerDay, the friend boards
 * from the same PlayerDay rows of each group's members.
 *
 * Future days are not revealed: the calendar shows their date only, so the
 * game of each day stays a small surprise and an admin can still swap it.
 */

import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import { vnDay } from '@/src/lib/player/ids';
import { challengeProgress, type ChallengeProgress, type DailyChallengeView, type ChallengeGoal } from '@/src/lib/daily/server';
import { CHRISTMAS_2026, dayPoints, eventDays, eventPhase, eventScore, type EventDayResult, type EventPhase, type EventScore } from './christmas2026';

const EVENTS = { [CHRISTMAS_2026.slug]: CHRISTMAS_2026 } as const;
export type SeasonalEvent = typeof CHRISTMAS_2026;

export function findEvent(slug: string): SeasonalEvent | null {
    return (EVENTS as Record<string, SeasonalEvent>)[slug] ?? null;
}

const date = (day: string) => new Date(`${day}T00:00:00.000Z`);
const iso = (d: Date) => d.toISOString().slice(0, 10);

export interface EventCalendarDay {
    day: string;
    /** Null for a day that has not come yet. */
    game: { id: string; title: string; image: string } | null;
    goal: ChallengeGoal | null;
    target: number | null;
    skill: string | null;
    done: boolean;
    points: number;
}

export interface EventView {
    slug: string;
    start: string;
    end: string;
    today: string;
    phase: EventPhase;
    days: EventCalendarDay[];
    /** Today's challenge and the player's progress on it, while the event is live. */
    todayChallenge: (DailyChallengeView & { progress: ChallengeProgress | null }) | null;
    score: EventScore | null;
}

async function dayResults(playerIds: string[], event: SeasonalEvent): Promise<Map<string, EventDayResult[]>> {
    const rows = playerIds.length
        ? await prisma.playerDay.findMany({
              where: { playerId: { in: playerIds }, day: { gte: date(event.start), lte: date(event.end) } },
              select: { playerId: true, day: true, rounds: true, challengeDoneAt: true },
          })
        : [];
    const by = new Map<string, EventDayResult[]>();
    for (const r of rows) {
        const list = by.get(r.playerId) ?? [];
        list.push({ day: iso(r.day), rounds: r.rounds, challengeDone: Boolean(r.challengeDoneAt) });
        by.set(r.playerId, list);
    }
    return by;
}

export async function eventView(event: SeasonalEvent, playerId: string | null, today: string = vnDay()): Promise<EventView> {
    const phase = eventPhase(today, event);
    const [challenges, results, games] = await Promise.all([
        prisma.dailyChallenge.findMany({
            where: { day: { gte: date(event.start), lte: date(event.end) } },
            select: { day: true, gameSlug: true, goal: true, target: true, skill: true },
        }),
        playerId ? dayResults([playerId], event) : Promise.resolve(new Map<string, EventDayResult[]>()),
        gameLookup(),
    ]);
    const byDay = new Map(challenges.map((c) => [iso(c.day), c]));
    const mine = new Map((playerId ? (results.get(playerId) ?? []) : []).map((r) => [r.day, r]));

    const days: EventCalendarDay[] = eventDays(event).map((day) => {
        const c = day <= today ? byDay.get(day) : undefined;
        const game = c ? games.get(c.gameSlug) : undefined;
        const result = mine.get(day);
        return {
            day,
            game: game ? { id: game.id, title: game.title, image: game.image } : null,
            goal: c ? (c.goal as ChallengeGoal) : null,
            target: c ? Number(c.target) : null,
            skill: c?.skill ?? null,
            done: Boolean(result?.challengeDone),
            points: result ? dayPoints(result, event) : 0,
        };
    });

    let todayChallenge: EventView['todayChallenge'] = null;
    const todayRow = phase === 'live' ? byDay.get(today) : undefined;
    if (todayRow) {
        const view: DailyChallengeView = {
            day: today,
            gameSlug: todayRow.gameSlug,
            goal: todayRow.goal as ChallengeGoal,
            target: Number(todayRow.target),
            skill: todayRow.skill,
        };
        todayChallenge = { ...view, progress: playerId ? await challengeProgress(playerId, view) : null };
    }

    return {
        slug: event.slug,
        start: event.start,
        end: event.end,
        today,
        phase,
        days,
        todayChallenge,
        score: playerId ? eventScore([...mine.values()], event) : null,
    };
}

export interface EventBoardRow {
    nickname: string;
    me: boolean;
    /** Null for a member who paused sharing in the group (C3). */
    points: number | null;
    daysDone: number | null;
}

export interface EventBoard {
    groupId: string;
    name: string;
    rows: EventBoardRow[];
}

/**
 * One board per friend group of the player. Boards are only ever shown to the
 * group's own members (sign-in required), never on a public page, so a member
 * under 18 is not exposed beyond the group; a paused member shows only their
 * nickname, as on the weekly board.
 */
export async function eventBoards(event: SeasonalEvent, playerId: string): Promise<EventBoard[]> {
    const memberships = await prisma.friendGroupMember.findMany({
        where: { playerId },
        orderBy: { joinedAt: 'asc' },
        select: {
            group: {
                select: {
                    id: true,
                    name: true,
                    members: { select: { playerId: true, nickname: true, sharePaused: true } },
                },
            },
        },
    });
    const visible = new Set<string>();
    for (const m of memberships) for (const member of m.group.members) if (!member.sharePaused || member.playerId === playerId) visible.add(member.playerId);
    const results = await dayResults([...visible], event);

    return memberships.map(({ group }) => {
        const rows: EventBoardRow[] = group.members.map((member) => {
            const shown = !member.sharePaused || member.playerId === playerId;
            const score = shown ? eventScore(results.get(member.playerId) ?? [], event) : null;
            return {
                nickname: member.nickname,
                me: member.playerId === playerId,
                points: score ? score.points : null,
                daysDone: score ? score.daysDone : null,
            };
        });
        rows.sort((a, b) => (b.points ?? -1) - (a.points ?? -1) || a.nickname.localeCompare(b.nickname, 'vi', { numeric: true }));
        return { groupId: group.id, name: group.name, rows };
    });
}
