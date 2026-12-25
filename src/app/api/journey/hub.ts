/**
 * H1 · J3: the journey hub on the server — a ship brought up to date, its stamps, and the H3
 * moments this player has not seen yet (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 4a, 11).
 *
 *  - Moments come from "JourneyMomentSeen": a completed stage shows its moment once to each member,
 *    on the next page they open (`justCompleted` of the sync is one of them). A member who joined a
 *    group after a stage was completed does not get that stage's moment.
 *  - Nothing here names another member: only the group's own name, and never for a family group in
 *    anything public (the share card, src/lib/share/journey.ts).
 */

import { prisma } from '@/src/lib/prisma';
import { FriendsError } from '@/src/lib/friends/server';
import { stageOf } from '@/src/lib/journey/stages';
import { finishOrder, syncGroupJourney, syncPlayerJourney, type ShipJourney } from '@/src/lib/journey/server';
import type { JourneyPayload, MomentOut, StampOut } from '@/src/components/journey/hub/model';

type Ship = { groupId: string } | { playerId: string };

async function stampsOf(ship: Ship): Promise<StampOut[]> {
    const rows = await prisma.journeyStage.findMany({
        where: { ...ship, completedAt: { not: null } },
        select: { id: true, stage: true, completedAt: true },
        orderBy: { stage: 'asc' },
    });
    return rows.map((r) => ({ id: Number(r.id), stage: r.stage, completedAt: (r.completedAt as Date).toISOString() }));
}

/** Completed stages of the ship whose moment `playerId` has not seen, completed at or after `since`. */
async function unseen(ship: Ship, stamps: readonly StampOut[], playerId: string, since: Date | null): Promise<MomentOut[]> {
    if (!stamps.length) return [];
    const ids = stamps.map((s) => BigInt(s.id));
    const seen = await prisma.$queryRaw<{ stageId: bigint }[]>`
        SELECT "stageId" FROM "JourneyMomentSeen" WHERE "playerId" = ${playerId}::uuid AND "stageId" = ANY(${ids}::bigint[])`;
    const done = new Set(seen.map((r) => Number(r.stageId)));
    const left = stamps.filter((s) => !done.has(s.id) && (!since || Date.parse(s.completedAt) >= since.getTime()));
    return Promise.all(left.map(async (s) => ({ ...s, order: await finishOrder(ship, s.stage) })));
}

function payload(j: ShipJourney, ship: JourneyPayload['ship'], stamps: StampOut[], moments: MomentOut[]): JourneyPayload {
    return {
        ship,
        xp: j.xp,
        done: j.done,
        current: j.current,
        have: j.have,
        target: j.target,
        percent: j.percent,
        waiting: j.waiting,
        expected: j.current ? stageOf(j.current).expected : null,
        stamps,
        moments,
    };
}

/** A player's own ship (guests too). */
export async function playerPayload(playerId: string): Promise<JourneyPayload> {
    const j = await syncPlayerJourney(playerId);
    const ship = { playerId };
    const stamps = await stampsOf(ship);
    const moments = await unseen(ship, stamps, playerId, null);
    return payload(j, { kind: 'PLAYER', groupId: null, name: null, family: false, members: 1 }, stamps, moments);
}

/** A group's ship, for one of its members. */
export async function groupPayload(groupId: string, playerId: string): Promise<JourneyPayload> {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: { name: true, kind: true, _count: { select: { members: true } }, members: { where: { playerId }, select: { joinedAt: true } } },
    });
    const me = group?.members[0];
    if (!group || !me) throw new FriendsError('friends.not_member', 404);
    const j = await syncGroupJourney(groupId);
    const ship = { groupId };
    const stamps = await stampsOf(ship);
    const moments = await unseen(ship, stamps, playerId, me.joinedAt);
    return payload(j, { kind: 'GROUP', groupId, name: group.name, family: group.kind === 'FAMILY', members: group._count.members }, stamps, moments);
}

/**
 * Mark moments seen (watched to the end or skipped). Only completed stages of ships this player is
 * on are written; any other id is ignored. Returns how many rows were new.
 */
export async function markSeen(playerId: string, ids: readonly number[]): Promise<number> {
    if (!ids.length) return 0;
    const list = ids.map((n) => BigInt(n));
    return prisma.$executeRaw`
        INSERT INTO "JourneyMomentSeen" ("stageId", "playerId")
        SELECT s."id", ${playerId}::uuid
        FROM "JourneyStage" s
        WHERE s."id" = ANY(${list}::bigint[])
          AND s."completedAt" IS NOT NULL
          AND (s."playerId" = ${playerId}::uuid
               OR s."groupId" IN (SELECT m."groupId" FROM "FriendGroupMember" m WHERE m."playerId" = ${playerId}::uuid))
        ON CONFLICT DO NOTHING`;
}
