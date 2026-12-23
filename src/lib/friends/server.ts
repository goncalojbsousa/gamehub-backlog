/**
 * C3 · Friend groups (server; no auth imports — routes resolve the player).
 *
 * Members are account players (sign-in required). Membership changes run in a
 * transaction that first locks the FriendGroup row (SELECT … FOR UPDATE), so
 * two joins racing for the 50th seat cannot both win, and an owner leaving
 * hands the group over atomically.
 */

import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { liveStreak } from '@/src/lib/player/streak';
import { gameLookup } from '@/src/lib/catalog/studio';
import {
    INVITE_MAX_USES,
    INVITE_TTL_MS,
    MAX_GROUPS_PER_PLAYER,
    MAX_MEMBERS,
    NAME_MAX,
    NICKNAME_MAX,
    cleanText,
    deriveInviteCode,
    hashInviteCode,
    vnWeekStart,
    type GroupKind,
} from './rules';

const asKind = (kind: string): GroupKind => (kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS');
/** S1: a group has an owner, up to two deputies (planet settings) and members. */
export type GroupRole = 'OWNER' | 'DEPUTY' | 'MEMBER';
const asRole = (role: string): GroupRole => (role === 'OWNER' ? 'OWNER' : role === 'DEPUTY' ? 'DEPUTY' : 'MEMBER');

export class FriendsError extends Error {
    constructor(public code: string, public status: number) {
        super(code);
    }
}

type Tx = Prisma.TransactionClient;

async function lockGroup(tx: Tx, groupId: string): Promise<boolean> {
    const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
    return rows.length > 0;
}

async function membership(tx: Tx | typeof prisma, groupId: string, playerId: string) {
    return tx.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } } });
}

export interface GroupSummary {
    id: string;
    name: string;
    kind: GroupKind;
    role: GroupRole;
    nickname: string;
    sharePaused: boolean;
    members: number;
}

export async function listGroups(playerId: string): Promise<GroupSummary[]> {
    const rows = await prisma.friendGroupMember.findMany({
        where: { playerId },
        orderBy: { joinedAt: 'asc' },
        select: {
            role: true,
            nickname: true,
            sharePaused: true,
            group: { select: { id: true, name: true, kind: true, _count: { select: { members: true } } } },
        },
    });
    return rows.map((r) => ({
        id: r.group.id,
        name: r.group.name,
        kind: asKind(r.group.kind),
        role: asRole(r.role),
        nickname: r.nickname,
        sharePaused: r.sharePaused,
        members: r.group._count.members,
    }));
}

export async function createGroup(playerId: string, name: string, nickname: string, kind: GroupKind = 'FRIENDS'): Promise<GroupSummary> {
    const groupName = cleanText(name, NAME_MAX);
    const nick = cleanText(nickname, NICKNAME_MAX);
    if (!groupName || !nick) throw new FriendsError('friends.name_required', 400);
    return prisma.$transaction(async (tx) => {
        // Serialise this player's joins/creates so the 5-group cap holds.
        await tx.$queryRaw`SELECT "id" FROM "Player" WHERE "id" = ${playerId}::uuid FOR UPDATE`;
        const count = await tx.friendGroupMember.count({ where: { playerId } });
        if (count >= MAX_GROUPS_PER_PLAYER) throw new FriendsError('friends.too_many_groups', 409);
        const group = await tx.friendGroup.create({ data: { name: groupName, kind, ownerPlayerId: playerId } });
        await tx.friendGroupMember.create({ data: { groupId: group.id, playerId, role: 'OWNER', nickname: nick } });
        return { id: group.id, name: group.name, kind, role: 'OWNER' as const, nickname: nick, sharePaused: false, members: 1 };
    });
}

function inviteSecret(): string {
    const secret = process.env.AUTH_SECRET;
    if (!secret) throw new Error('AUTH_SECRET is needed to show group invite codes');
    return secret;
}

export interface GroupInvite {
    id: string;
    code: string;
    uses: number;
    maxUses: number;
    expiresAt: string;
    canRevoke: boolean;
}

type InviteRow = { id: string; codeHash: string; uses: number; maxUses: number; expiresAt: Date; issuedByPlayerId: string };

/** The row's code, if it can be worked out again (codes made before this rule were random). */
function readable(row: InviteRow, secret: string): string | null {
    const code = deriveInviteCode(row.id, secret);
    return hashInviteCode(code) === row.codeHash ? code : null;
}

const liveInvite = (groupId: string) => ({ groupId, revokedAt: null, expiresAt: { gt: new Date() } });
const inviteSelect = { id: true, codeHash: true, uses: true, maxUses: true, expiresAt: true, issuedByPlayerId: true } as const;

function view(row: InviteRow, code: string, playerId: string, role: string): GroupInvite {
    return {
        id: row.id,
        code,
        uses: row.uses,
        maxUses: row.maxUses,
        expiresAt: row.expiresAt.toISOString(),
        canRevoke: row.issuedByPlayerId === playerId || role === 'OWNER',
    };
}

/**
 * A group has at most one live invite code: the newest one that still has
 * uses left. Asking for a code returns that one to every member; a new code is
 * made only when there is none (expired after 24 h, used up, or revoked), and
 * any other code still open is closed at the same moment. The group row lock
 * keeps two members who ask at once from making two codes.
 */
export async function createInvite(groupId: string, playerId: string): Promise<GroupInvite> {
    const secret = inviteSecret();
    return prisma.$transaction(async (tx) => {
        if (!(await lockGroup(tx, groupId))) throw new FriendsError('friends.not_member', 404);
        const member = await membership(tx, groupId, playerId);
        if (!member) throw new FriendsError('friends.not_member', 404);
        const open = await tx.friendGroupInvite.findMany({ where: liveInvite(groupId), orderBy: { createdAt: 'desc' }, select: inviteSelect });
        const current = open.find((r) => r.uses < r.maxUses);
        const code = current ? readable(current, secret) : null;
        if (current && code) {
            const others = open.filter((r) => r.id !== current.id).map((r) => r.id);
            if (others.length) await tx.friendGroupInvite.updateMany({ where: { id: { in: others } }, data: { revokedAt: new Date() } });
            return view(current, code, playerId, member.role);
        }
        if (open.length) await tx.friendGroupInvite.updateMany({ where: { id: { in: open.map((r) => r.id) } }, data: { revokedAt: new Date() } });
        const id = randomUUID();
        const fresh = deriveInviteCode(id, secret);
        const row = await tx.friendGroupInvite.create({
            data: {
                id,
                groupId,
                codeHash: hashInviteCode(fresh),
                issuedByPlayerId: playerId,
                maxUses: INVITE_MAX_USES,
                expiresAt: new Date(Date.now() + INVITE_TTL_MS),
            },
            select: inviteSelect,
        });
        return view(row, fresh, playerId, member.role);
    });
}

/** The group's live code for the board, or null when there is none to show (the button then makes one). */
export async function currentInvite(groupId: string, playerId: string): Promise<GroupInvite | null> {
    const member = await membership(prisma, groupId, playerId);
    if (!member) throw new FriendsError('friends.not_member', 404);
    const rows = await prisma.friendGroupInvite.findMany({ where: liveInvite(groupId), orderBy: { createdAt: 'desc' }, take: 1, select: inviteSelect });
    const row = rows[0];
    if (!row || row.uses >= row.maxUses) return null;
    const code = readable(row, inviteSecret());
    return code ? view(row, code, playerId, member.role) : null;
}

export async function revokeInvite(inviteId: string, playerId: string): Promise<void> {
    const invite = await prisma.friendGroupInvite.findUnique({ where: { id: inviteId }, select: { groupId: true, issuedByPlayerId: true } });
    if (!invite) throw new FriendsError('friends.invite_unknown', 404);
    const member = await membership(prisma, invite.groupId, playerId);
    if (!member || (invite.issuedByPlayerId !== playerId && member.role !== 'OWNER')) throw new FriendsError('friends.forbidden', 403);
    await prisma.friendGroupInvite.update({ where: { id: inviteId }, data: { revokedAt: new Date() } });
}

/** What a code opens, for the join screen (no membership needed). */
export async function previewInvite(code: string) {
    const invite = await prisma.friendGroupInvite.findUnique({
        where: { codeHash: hashInviteCode(code) },
        select: { revokedAt: true, expiresAt: true, uses: true, maxUses: true, group: { select: { id: true, name: true, _count: { select: { members: true } } } } },
    });
    if (!invite || invite.revokedAt || invite.expiresAt <= new Date() || invite.uses >= invite.maxUses) return null;
    return { groupId: invite.group.id, name: invite.group.name, members: invite.group._count.members, full: invite.group._count.members >= MAX_MEMBERS };
}

export async function joinByCode(code: string, playerId: string, nickname: string): Promise<{ groupId: string; kind: GroupKind; already: boolean }> {
    const nick = cleanText(nickname, NICKNAME_MAX);
    if (!nick) throw new FriendsError('friends.name_required', 400);
    const codeHash = hashInviteCode(code);
    return prisma.$transaction(async (tx) => {
        const invite = await tx.friendGroupInvite.findUnique({ where: { codeHash }, include: { group: { select: { kind: true } } } });
        if (!invite || invite.revokedAt || invite.expiresAt <= new Date() || invite.uses >= invite.maxUses) {
            throw new FriendsError('friends.invite_invalid', 404);
        }
        if (!(await lockGroup(tx, invite.groupId))) throw new FriendsError('friends.invite_invalid', 404);
        if (await membership(tx, invite.groupId, playerId)) return { groupId: invite.groupId, kind: asKind(invite.group.kind), already: true };
        await tx.$queryRaw`SELECT "id" FROM "Player" WHERE "id" = ${playerId}::uuid FOR UPDATE`;
        const mine = await tx.friendGroupMember.count({ where: { playerId } });
        if (mine >= MAX_GROUPS_PER_PLAYER) throw new FriendsError('friends.too_many_groups', 409);
        const members = await tx.friendGroupMember.count({ where: { groupId: invite.groupId } });
        if (members >= MAX_MEMBERS) throw new FriendsError('friends.full', 409);
        await tx.friendGroupMember.create({ data: { groupId: invite.groupId, playerId, role: 'MEMBER', nickname: nick } });
        await tx.friendGroupInvite.update({ where: { id: invite.id }, data: { uses: { increment: 1 } } });
        return { groupId: invite.groupId, kind: asKind(invite.group.kind), already: false };
    });
}

/** Leave; an owner hands over to the earliest deputy, else the earliest member; the last one out deletes the group. */
export async function leaveGroup(groupId: string, playerId: string): Promise<{ deleted: boolean; newOwner: string | null }> {
    return prisma.$transaction(async (tx) => {
        if (!(await lockGroup(tx, groupId))) throw new FriendsError('friends.not_member', 404);
        const me = await membership(tx, groupId, playerId);
        if (!me) throw new FriendsError('friends.not_member', 404);
        await tx.friendGroupMember.delete({ where: { groupId_playerId: { groupId, playerId } } });
        const order = [{ joinedAt: 'asc' as const }, { playerId: 'asc' as const }];
        const next =
            (me.role === 'OWNER' ? await tx.friendGroupMember.findFirst({ where: { groupId, role: 'DEPUTY' }, orderBy: order }) : null) ??
            (await tx.friendGroupMember.findFirst({ where: { groupId }, orderBy: order }));
        if (!next) {
            await tx.friendGroup.delete({ where: { id: groupId } });
            return { deleted: true, newOwner: null };
        }
        if (me.role === 'OWNER') {
            await tx.friendGroupMember.update({ where: { groupId_playerId: { groupId, playerId: next.playerId } }, data: { role: 'OWNER' } });
            await tx.friendGroup.update({ where: { id: groupId }, data: { ownerPlayerId: next.playerId } });
            return { deleted: false, newOwner: next.playerId };
        }
        return { deleted: false, newOwner: null };
    });
}

/**
 * The owner takes a member out (owner decision 23/12/2026, V-18): what was sent in the group goes with
 * the membership (foreign keys), as when leaving. The group's live invite codes are cancelled in the same
 * step, or the person could walk back in with the code every member sees.
 */
export async function removeMember(groupId: string, playerId: string, targetId: string): Promise<{ removed: true }> {
    // Oneself: that is "Rời nhóm", which hands the group over.
    if (targetId === playerId) throw new FriendsError('friends.invalid', 400);
    return prisma.$transaction(async (tx) => {
        if (!(await lockGroup(tx, groupId))) throw new FriendsError('friends.not_member', 404);
        const me = await membership(tx, groupId, playerId);
        if (!me) throw new FriendsError('friends.not_member', 404);
        if (me.role !== 'OWNER') throw new FriendsError('friends.forbidden', 403);
        const gone = await tx.friendGroupMember.deleteMany({ where: { groupId, playerId: targetId, role: { not: 'OWNER' } } });
        if (gone.count !== 1) throw new FriendsError('friends.not_member', 404);
        await tx.friendGroupInvite.updateMany({ where: { groupId, revokedAt: null }, data: { revokedAt: new Date() } });
        return { removed: true as const };
    });
}

export async function updateMembership(groupId: string, playerId: string, patch: { nickname?: string; sharePaused?: boolean; name?: string }) {
    const me = await membership(prisma, groupId, playerId);
    if (!me) throw new FriendsError('friends.not_member', 404);
    const data: { nickname?: string; sharePaused?: boolean } = {};
    if (patch.nickname !== undefined) {
        const nick = cleanText(patch.nickname, NICKNAME_MAX);
        if (!nick) throw new FriendsError('friends.name_required', 400);
        data.nickname = nick;
    }
    if (patch.sharePaused !== undefined) data.sharePaused = patch.sharePaused;
    if (Object.keys(data).length) await prisma.friendGroupMember.update({ where: { groupId_playerId: { groupId, playerId } }, data });
    if (patch.name !== undefined) {
        if (me.role !== 'OWNER') throw new FriendsError('friends.forbidden', 403);
        const name = cleanText(patch.name, NAME_MAX);
        if (!name) throw new FriendsError('friends.name_required', 400);
        await prisma.$transaction([
            prisma.friendGroup.update({ where: { id: groupId }, data: { name } }),
            // S1: the group's name is its planet's name; the change goes in the planet log.
            prisma.groupPlanetLog.create({ data: { groupId, playerId, nickname: data.nickname ?? me.nickname, action: 'NAME', detail: name } }),
        ]);
    }
}

export interface BoardRow {
    nickname: string;
    /** Sign-in email, in family groups only (friend groups never show it); null for a guest. */
    email: string | null;
    me: boolean;
    role: GroupRole;
    paused: boolean;
    weekXp: number | null;
    /** S1: XP given to the planet this week (60 a day cap); null when hidden or not asked for. */
    given: number | null;
    streak: number | null;
    pinned: { gameSlug: string; title: string; score: number } | null;
}

/**
 * Weekly board (XP since Monday 00:00 VN). Paused members show only their nickname.
 * `givenBy` (S1): XP each member gave the planet this week; the board then sorts by it.
 */
export async function groupBoard(groupId: string, playerId: string, givenBy?: Map<string, number>): Promise<{ id: string; name: string; kind: GroupKind; weekStart: string; rows: BoardRow[] }> {
    const group = await prisma.friendGroup.findUnique({
        where: { id: groupId },
        select: {
            id: true,
            name: true,
            kind: true,
            members: { select: { playerId: true, nickname: true, role: true, sharePaused: true, joinedAt: true, player: { select: { user: { select: { email: true } } } } } },
        },
    });
    if (!group || !group.members.some((m) => m.playerId === playerId)) throw new FriendsError('friends.not_member', 404);
    const ids = group.members.filter((m) => !m.sharePaused || m.playerId === playerId).map((m) => m.playerId);
    const since = vnWeekStart();
    const [xp, progress, pins] = await Promise.all([
        prisma.xpLedgerEntry.groupBy({ by: ['playerId'], where: { playerId: { in: ids }, createdAt: { gte: since } }, _sum: { xp: true } }),
        prisma.playerProgress.findMany({ where: { playerId: { in: ids } }, select: { playerId: true, currentStreak: true, lastActiveDay: true } }),
        prisma.playerGameStat.findMany({
            where: { playerId: { in: ids }, pinned: true, bestScore: { not: null } },
            orderBy: { bestScoreAt: 'desc' },
            select: { playerId: true, gameSlug: true, bestScore: true },
        }),
    ]);
    const xpBy = new Map(xp.map((r) => [r.playerId as string, r._sum.xp ?? 0]));
    const streakBy = new Map(progress.map((r) => [r.playerId, liveStreak(r.currentStreak, r.lastActiveDay, vnDay())]));
    const pinBy = new Map<string, { gameSlug: string; bestScore: bigint | null }>();
    for (const p of pins) if (!pinBy.has(p.playerId)) pinBy.set(p.playerId, p);

    const games = await gameLookup();
    const rows: BoardRow[] = group.members.map((m) => {
        const visible = !m.sharePaused || m.playerId === playerId;
        const pin = visible ? pinBy.get(m.playerId) : undefined;
        return {
            nickname: m.nickname,
            email: group.kind === 'FAMILY' ? (m.player.user?.email ?? null) : null,
            me: m.playerId === playerId,
            role: asRole(m.role),
            paused: m.sharePaused,
            given: givenBy && visible && !m.sharePaused ? (givenBy.get(m.playerId) ?? 0) : null,
            weekXp: visible ? (xpBy.get(m.playerId) ?? 0) : null,
            streak: visible ? (streakBy.get(m.playerId) ?? 0) : null,
            pinned: pin ? { gameSlug: pin.gameSlug, title: games.getAny(pin.gameSlug)?.title ?? pin.gameSlug, score: Number(pin.bestScore) } : null,
        };
    });
    rows.sort((a, b) => (givenBy ? (b.given ?? -1) - (a.given ?? -1) : 0) || (b.weekXp ?? -1) - (a.weekXp ?? -1) || a.nickname.localeCompare(b.nickname, 'vi', { numeric: true }));
    return { id: group.id, name: group.name, kind: asKind(group.kind), weekStart: since.toISOString(), rows };
}
