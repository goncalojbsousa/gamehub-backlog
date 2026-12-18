/**
 * H1 · Hành trình on the server: bring a ship's stages up to date and read them
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4, 4a, 11, 13).
 *
 *  - A group ship's journey XP is its planet XP ("FriendGroup"."planetXp", 60 XP a member a day),
 *    brought up to date by `syncPlanet` first.
 *  - A player's own ship counts the player's ledger XP, at most 60 a Vietnam day.
 *  - Stage rows ("JourneyStage") are written under a lock on the ship, so two pages opening at
 *    once cannot complete a stage twice; the database refuses any other order (triggers).
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { syncPlanet } from '@/src/lib/friends/planet';
import { DAILY_CAP } from '@/src/lib/planet/progress';
import { plan, viewJourney, type JourneyView, type ShipKind, type StageRow } from './stages';

type Tx = Prisma.TransactionClient;

export interface ShipJourney extends JourneyView {
    /** Stages this call completed (the page shows the H3 moment for them once). */
    justCompleted: number[];
}

const SELECT_ROWS = { stage: true, xpAtStart: true, startedAt: true, completedAt: true, target: true, memberCount: true } as const;

async function apply(tx: Tx, ship: { groupId?: string; playerId?: string }, kind: ShipKind, xp: number, members: number, now: Date): Promise<ShipJourney> {
    const where = ship.groupId ? { groupId: ship.groupId } : { playerId: ship.playerId };
    let rows: StageRow[] = await tx.journeyStage.findMany({ where, select: SELECT_ROWS, orderBy: { stage: 'asc' } });
    const steps = plan(kind, xp, members, rows);
    const justCompleted: number[] = [];
    for (const s of steps) {
        if (s.kind === 'open') {
            await tx.journeyStage.create({ data: { ...where, stage: s.stage, xpAtStart: s.xpAtStart, startedAt: now } });
        } else {
            await tx.journeyStage.updateMany({
                where: { ...where, stage: s.stage, completedAt: null },
                data: { completedAt: now, target: s.target, memberCount: s.memberCount },
            });
            justCompleted.push(s.stage);
        }
    }
    if (steps.length) rows = await tx.journeyStage.findMany({ where, select: SELECT_ROWS, orderBy: { stage: 'asc' } });
    return { ...viewJourney(kind, xp, members, rows), justCompleted };
}

/** A group's ship, brought up to date. Caller must have checked membership. */
export async function syncGroupJourney(groupId: string, now: Date = new Date()): Promise<ShipJourney> {
    const planet = await syncPlanet(groupId, now);
    const members = await prisma.friendGroupMember.count({ where: { groupId } });
    return prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT 1 FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
        return apply(tx, { groupId }, 'GROUP', planet.xp, members, now);
    });
}

/** A player's journey XP: ledger XP per Vietnam day, at most 60 a day. */
export async function playerJourneyXp(playerId: string): Promise<number> {
    const rows = await prisma.$queryRaw<{ xp: bigint | number | null }[]>`
        SELECT COALESCE(SUM(LEAST(${DAILY_CAP}::int, d.xp)), 0) AS xp
        FROM (
            SELECT SUM("xp") AS xp
            FROM "XpLedgerEntry"
            WHERE "playerId" = ${playerId}::uuid AND "xp" > 0
            GROUP BY (("createdAt" AT TIME ZONE 'UTC') + INTERVAL '7 hours')::date
        ) d`;
    return Number(rows[0]?.xp ?? 0);
}

/** A player's own ship, brought up to date. */
export async function syncPlayerJourney(playerId: string, now: Date = new Date()): Promise<ShipJourney> {
    const xp = await playerJourneyXp(playerId);
    return prisma.$transaction(async (tx) => {
        // $executeRaw: pg_advisory_xact_lock returns void, which $queryRaw cannot deserialize.
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${'journey:' + playerId}, 0))`;
        return apply(tx, { playerId }, 'PLAYER', xp, 1, now);
    });
}

/** The order a ship completed `stage` in among ships of its kind (1 = first). Null if not completed. */
export async function finishOrder(ship: { groupId?: string; playerId?: string }, stage: number): Promise<number | null> {
    const mine = await prisma.journeyStage.findFirst({
        where: { ...(ship.groupId ? { groupId: ship.groupId } : { playerId: ship.playerId }), stage, completedAt: { not: null } },
        select: { id: true, completedAt: true },
    });
    if (!mine?.completedAt) return null;
    const kindFilter = ship.groupId ? { groupId: { not: null } } : { playerId: { not: null } };
    const before = await prisma.journeyStage.count({
        where: {
            stage,
            ...kindFilter,
            OR: [{ completedAt: { lt: mine.completedAt } }, { completedAt: mine.completedAt, id: { lt: mine.id } }],
        },
    });
    return before + 1;
}

export interface StageTotals {
    /** Ships of each kind on stage n (index n − 1); the last entry counts ships that finished all ten. */
    groups: number[];
    players: number[];
}

/** How many ships are on each stage, for /universe (totals only, never names). */
export async function stageTotals(): Promise<StageTotals> {
    // A ship is on the stage after its last completed one (waiting there if it is not released).
    const rows = await prisma.$queryRaw<{ kind: string; stage: number; n: bigint }[]>`
        SELECT s.kind, LEAST(s.done + 1, 11)::int AS stage, COUNT(*) AS n
        FROM (
            SELECT CASE WHEN "groupId" IS NOT NULL THEN 'G' ELSE 'P' END AS kind,
                   COALESCE("groupId", "playerId") AS ship,
                   COUNT("completedAt")::int AS done
            FROM "JourneyStage"
            GROUP BY 1, 2
        ) s
        GROUP BY 1, 2`;
    const groups = new Array(11).fill(0);
    const players = new Array(11).fill(0);
    for (const r of rows) (r.kind === 'G' ? groups : players)[Number(r.stage) - 1] = Number(r.n);
    return { groups, players };
}
