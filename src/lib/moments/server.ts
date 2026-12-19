/**
 * Khoảnh khắc Game9K, server side (docs/nghiep-vu/48-khoanh-khac-nhom.md).
 *
 * No auth imports: routes resolve the account's primary player (friendsRoute) and pass it in.
 * The database does the strict parts (times, 10 a day, 3 live per group, frozen content, seen
 * once: app_private.open_moment); this file checks membership, age, the score and the game.
 *
 * Never returned: email, account name, birth year, play time, who has seen a moment. A moment's
 * body carries the sender's nickname in that group and nothing else about them.
 */

import { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { findGame, gameLookup } from '@/src/lib/catalog/studio';
import { cardImageUrl } from '@/src/data/playcombo';
import { minAge } from '@/src/data/age-ratings';
import { isMinor, safeAge } from '@/src/lib/player/age';
import { newShareCode } from '@/src/lib/player/ids';
import { CHALLENGE_DAYS } from '@/src/lib/share/server';
import { FriendsError } from '@/src/lib/friends/server';
import { playHref } from '@/src/components/play/play-extras';
import {
    cleanScene,
    hasScene,
    type ChipPose,
    type Composer,
    type GroupMoments,
    type MomentBody,
    type MomentGame,
    type MomentHeader,
    type MomentKind,
    type MomentNote,
    type MomentScene,
    type MomentReportRow,
    type ReportReason,
    type SentMoment,
} from './shared';

const live = () => ({ withdrawnAt: null, expiresAt: { gt: new Date() } });

/** A score is offered for a moment only from a round this recent. */
const SCORE_WINDOW_MS = 2 * 3_600_000;
const DB_ERRORS = ['moment.blocked', 'moment.slow_down', 'moment.again'] as const;

const fail = (code: string, status: number): never => {
    throw new FriendsError(code, status);
};

type PlayComboLike = { id: string; title: string; image: string; category: string };
const gameOf = (g: PlayComboLike): MomentGame => ({ id: g.id, title: g.title, image: cardImageUrl(g.image, 400) });

async function birthYearOf(playerId: string): Promise<number | null> {
    const p = await prisma.player.findUnique({ where: { id: playerId }, select: { user: { select: { birthYear: true } } } });
    return p?.user?.birthYear ?? null;
}

/** Can someone of this birth year see a game that needs `need` years? No birth year: only 18+ is held back (as for gifts). */
const oldEnough = (birthYear: number | null, need: number) => (birthYear === null ? need < 18 : safeAge(birthYear) >= need);

async function curations(slugs: string[]) {
    if (!slugs.length) return new Map<string, { shelf: string; ageRating: string; scoreOrder: string }>();
    const rows = await prisma.gameCuration.findMany({ where: { gameSlug: { in: slugs } }, select: { gameSlug: true, shelf: true, ageRating: true, scoreOrder: true } });
    return new Map(rows.map((r) => [r.gameSlug, r]));
}

/** The last score of this game the server saw this player reach, in an unflagged round, within two hours. */
async function recentScore(playerId: string, gameSlug: string): Promise<{ value: number; isRecord: boolean } | null> {
    const rows = await prisma.$queryRaw<Array<{ score: bigint }>>`
        SELECT e."score" FROM "PlayEvent" e
         WHERE e."playerId" = ${playerId}::uuid AND e."gameSlug" = ${gameSlug} AND e."type" = 'ROUND_END'
           AND e."score" IS NOT NULL AND (e."flags" & 2) = 0 AND e."occurredAt" > ${new Date(Date.now() - SCORE_WINDOW_MS)}
         ORDER BY e."occurredAt" DESC LIMIT 1`;
    if (!rows.length) return null;
    const value = Number(rows[0].score);
    const stat = await prisma.playerGameStat.findUnique({ where: { playerId_gameSlug: { playerId, gameSlug } }, select: { bestScore: true, rounds: true } });
    return { value, isRecord: Boolean(stat && stat.rounds > 1 && stat.bestScore !== null && Number(stat.bestScore) === value) };
}

// ─── Sending ────────────────────────────────────────────────────────────────────

export async function composer(playerId: string, gameSlug: string): Promise<Composer> {
    const game = await findGame(gameSlug);
    if (!game) fail('moment.no_game', 404);
    const [birthYear, groups, score, sentToday, player, liveRows] = await Promise.all([
        birthYearOf(playerId),
        prisma.friendGroupMember.findMany({
            where: { playerId },
            orderBy: { joinedAt: 'asc' },
            select: { nickname: true, group: { select: { id: true, name: true, kind: true, _count: { select: { members: true } } } } },
        }),
        recentScore(playerId, game!.id),
        prisma.groupMoment.count({ where: { senderPlayerId: playerId, createdAt: { gt: new Date(Date.now() - 86_400_000) } } }),
        prisma.player.findUnique({ where: { id: playerId }, select: { momentsBlockedUntil: true } }),
        prisma.groupMoment.groupBy({ by: ['groupId'], where: { senderPlayerId: playerId, ...live() }, _count: { _all: true } }),
    ]);
    const liveIn = new Map(liveRows.map((r) => [r.groupId, r._count._all]));
    const minor = birthYear === null || isMinor(birthYear);
    return {
        game: gameOf(game!),
        needsBirthYear: birthYear === null,
        minor,
        groups: groups.map(({ group, nickname }) => ({
            id: group.id,
            name: group.name,
            kind: group.kind === 'FAMILY' ? 'FAMILY' : 'FRIENDS',
            members: group._count.members,
            nickname,
            live: liveIn.get(group.id) ?? 0,
            canSend: birthYear !== null && (!minor || group.kind === 'FAMILY'),
        })),
        score,
        scene: hasScene(game!.id),
        sentToday,
        blocked: Boolean(player?.momentsBlockedUntil && player.momentsBlockedUntil > new Date()),
    };
}

export interface SendInput {
    groupIds: string[];
    kind: MomentKind;
    gameSlug: string;
    note: MomentNote;
    chipPose?: ChipPose;
    scene?: unknown;
}

/** Send one moment into each chosen group. Nothing is ever sent without this call (no auto-send). */
export async function sendMoment(playerId: string, input: SendInput): Promise<{ ids: string[] }> {
    const birthYear = await birthYearOf(playerId);
    if (birthYear === null) fail('moment.birth_year', 403);
    const game = await findGame(input.gameSlug);
    const curation = (await curations([input.gameSlug])).get(input.gameSlug);
    if (!game || curation?.shelf === 'HIDDEN' || curation?.shelf === 'REMOVED') fail('moment.no_game', 404);

    const groupIds = [...new Set(input.groupIds)];
    const members = await prisma.friendGroupMember.findMany({
        where: { playerId, groupId: { in: groupIds } },
        select: { groupId: true, group: { select: { kind: true } } },
    });
    if (!groupIds.length || members.length !== groupIds.length) fail('moment.no_group', 404);
    // Q2 (19/12/2026): under 18, only into family groups until the lawyer answers L1.
    if (isMinor(birthYear) && members.some((m) => m.group.kind !== 'FAMILY')) fail('moment.family_only', 403);

    let score: bigint | null = null;
    let isRecord = false;
    let scene: MomentScene | null = null;
    let chipPose: ChipPose | null = null;
    if (input.kind === 'SCORE') {
        // Never the browser's number: the last round the server recorded.
        const seen = await recentScore(playerId, game!.id);
        if (!seen) fail('moment.no_score', 422);
        score = BigInt(seen!.value);
        isRecord = seen!.isRecord;
    } else if (input.kind === 'SCENE') {
        scene = cleanScene(game!.id, input.scene);
        if (!scene) fail('moment.bad_scene', 422);
    } else {
        chipPose = input.chipPose ?? 'cheer';
    }

    try {
        const ids = await prisma.$transaction(async (tx) => {
            const out: string[] = [];
            for (const groupId of groupIds) {
                const row = await tx.groupMoment.create({
                    data: {
                        groupId,
                        senderPlayerId: playerId,
                        kind: input.kind,
                        gameSlug: game!.id,
                        score,
                        isRecord,
                        chipPose,
                        scene: scene === null ? Prisma.DbNull : (scene as unknown as Prisma.InputJsonValue),
                        note: input.note,
                    },
                    select: { id: true },
                });
                out.push(row.id);
            }
            return out;
        });
        return { ids };
    } catch (error) {
        const message = error instanceof Error ? error.message : '';
        const code = DB_ERRORS.find((c) => message.includes(c));
        if (code) fail(code, code === 'moment.blocked' ? 403 : 429);
        throw error;
    }
}

// ─── Receiving ──────────────────────────────────────────────────────────────────

async function member(groupId: string, playerId: string) {
    const m = await prisma.friendGroupMember.findUnique({
        where: { groupId_playerId: { groupId, playerId } },
        select: { role: true, momentsOff: true, group: { select: { name: true } } },
    });
    if (!m) fail('friends.not_member', 404);
    return m!;
}

/** Moments not seen yet in one group (or every group), sent by others, that this person may see. */
export async function inbox(playerId: string, groupId?: string): Promise<MomentHeader[]> {
    const birthYear = await birthYearOf(playerId);
    const rows = await prisma.groupMoment.findMany({
        where: {
            ...live(),
            ...(groupId ? { groupId } : {}),
            senderPlayerId: { not: playerId },
            views: { none: { viewerPlayerId: playerId } },
            sender: {
                group: { members: { some: { playerId, momentsOff: false } } },
                momentMutedBy: { none: { playerId } },
            },
        },
        orderBy: { createdAt: 'desc' },
        take: 30,
        select: { id: true, groupId: true, kind: true, gameSlug: true, createdAt: true, sender: { select: { nickname: true } } },
    });
    if (!rows.length) return [];
    const [games, cur] = await Promise.all([gameLookup(), curations([...new Set(rows.map((r) => r.gameSlug))])]);
    return rows.flatMap((r) => {
        const game = games.getAny(r.gameSlug);
        if (!game || !oldEnough(birthYear, minAge(game, cur.get(r.gameSlug)?.ageRating))) return [];
        return [{ id: r.id, groupId: r.groupId, nickname: r.sender.nickname, kind: r.kind as MomentKind, game: gameOf(game), createdAt: r.createdAt.toISOString() }];
    });
}

/** Everything the group page needs: waiting moments, what I sent (with a count of viewers), my settings. */
export async function groupMoments(playerId: string, groupId: string): Promise<GroupMoments> {
    const me = await member(groupId, playerId);
    const [waiting, sentRows, mutes] = await Promise.all([
        me.momentsOff ? Promise.resolve([]) : inbox(playerId, groupId),
        prisma.groupMoment.findMany({
            where: { groupId, senderPlayerId: playerId, expiresAt: { gt: new Date() } },
            orderBy: { createdAt: 'desc' },
            take: 10,
            select: { id: true, kind: true, gameSlug: true, createdAt: true, expiresAt: true, withdrawnAt: true, _count: { select: { views: true } } },
        }),
        prisma.groupMomentMute.findMany({ where: { groupId, playerId }, select: { mutedPlayerId: true, muted: { select: { nickname: true } } } }),
    ]);
    const games = await gameLookup();
    const sent: SentMoment[] = sentRows.flatMap((r) => {
        const game = games.getAny(r.gameSlug);
        if (!game) return [];
        return [{
            id: r.id,
            groupId,
            group: me.group.name,
            kind: r.kind as MomentKind,
            game: gameOf(game),
            createdAt: r.createdAt.toISOString(),
            expiresAt: r.expiresAt.toISOString(),
            viewers: r._count.views,
            withdrawn: r.withdrawnAt !== null,
        }];
    });
    return {
        inbox: waiting,
        sent,
        momentsOff: me.momentsOff,
        mutes: mutes.map((m) => ({ playerId: m.mutedPlayerId, nickname: m.muted.nickname })),
        editor: me.role === 'OWNER' || me.role === 'DEPUTY',
    };
}

export type OpenResult = { status: 'ok' | 'own'; moment: MomentBody } | { status: 'seen'; game: MomentGame } | { status: 'expired' | 'missing' };

/** Open a moment: its body is given once to each member (app_private.open_moment records the view). */
export async function openMoment(playerId: string, id: string): Promise<OpenResult> {
    const head = await prisma.groupMoment.findUnique({ where: { id }, select: { gameSlug: true, groupId: true } });
    if (!head) return { status: 'expired' };
    const [birthYear, game, cur] = await Promise.all([birthYearOf(playerId), (await gameLookup()).getAny(head.gameSlug), curations([head.gameSlug])]);
    const c = cur.get(head.gameSlug);
    // A game above the viewer's age is not theirs to see; nothing is recorded.
    if (!game || !oldEnough(birthYear, minAge(game, c?.ageRating))) return { status: 'missing' };
    const rows = await prisma.$queryRaw<Array<{ result: string }>>`
        SELECT app_private.open_moment(${id}::uuid, ${playerId}::uuid, now())::text AS result`;
    const result = JSON.parse(rows[0].result) as { status: string; moment?: Record<string, unknown> };
    // Seen already: the game is still offered, so a link opened twice is never a dead end.
    if (result.status === 'seen') return { status: 'seen', game: gameOf(game) };
    if ((result.status !== 'ok' && result.status !== 'own') || !result.moment) {
        return { status: result.status === 'expired' ? 'expired' : 'missing' };
    }
    const m = result.moment;
    const group = await prisma.friendGroup.findUnique({ where: { id: head.groupId }, select: { name: true } });
    return {
        status: result.status,
        moment: {
            id: String(m.id),
            groupId: head.groupId,
            group: group?.name ?? '',
            nickname: String(m.nickname ?? ''),
            kind: m.kind as MomentKind,
            game: gameOf(game),
            score: m.score === null || m.score === undefined ? null : Number(m.score),
            isRecord: Boolean(m.isRecord),
            chipPose: (m.chipPose as ChipPose | null) ?? null,
            scene: (m.scene as MomentScene | null) ?? null,
            note: m.note as MomentNote,
            createdAt: String(m.createdAt),
            expiresAt: String(m.expiresAt),
            lowerIsBetter: c?.scoreOrder === 'ASC',
        },
    };
}

/**
 * "Thách lại": a score moment becomes the sender's challenge (one ShareLink per moment, made on the
 * first tap, kênh 'moment'); other moments just open the game. Only someone who opened it may.
 */
export async function challengeFromMoment(playerId: string, id: string): Promise<{ url: string; challenge: boolean }> {
    const view = await prisma.groupMomentView.findUnique({ where: { momentId_viewerPlayerId: { momentId: id, viewerPlayerId: playerId } }, select: { challengedAt: true } });
    if (!view) fail('moment.forbidden', 403);
    const m = await prisma.groupMoment.findUnique({ where: { id }, select: { kind: true, gameSlug: true, score: true, senderPlayerId: true, challengeCode: true } });
    if (!m) fail('moment.expired', 410);
    if (!view!.challengedAt) {
        await prisma.groupMomentView.update({ where: { momentId_viewerPlayerId: { momentId: id, viewerPlayerId: playerId } }, data: { challengedAt: new Date() } });
    }
    if (m!.kind !== 'SCORE' || m!.score === null) {
        const game = await findGame(m!.gameSlug);
        if (!game) fail('moment.no_game', 404);
        return { url: playHref(game!.id, game!.title), challenge: false };
    }
    let code = m!.challengeCode;
    if (!code) {
        code = newShareCode();
        await prisma.shareLink.create({
            data: {
                code,
                kind: 'CHALLENGE',
                creatorPlayerId: m!.senderPlayerId,
                channel: 'moment',
                gameSlug: m!.gameSlug,
                score: m!.score,
                expiresAt: new Date(Date.now() + CHALLENGE_DAYS * 86_400_000),
            },
        });
        // Two first taps at once: the one that sets the code wins; the other link stays unused.
        const set = await prisma.groupMoment.updateMany({ where: { id, challengeCode: null }, data: { challengeCode: code } });
        if (set.count === 0) {
            await prisma.shareLink.delete({ where: { code } }).catch(() => undefined);
            code = (await prisma.groupMoment.findUnique({ where: { id }, select: { challengeCode: true } }))?.challengeCode ?? null;
            if (!code) fail('moment.expired', 410);
        }
    }
    return { url: `/c/${code}`, challenge: true };
}

/** Take a moment back (its sender), or down (the group's owner or a deputy). It goes at once for everyone. */
export async function withdrawMoment(playerId: string, id: string): Promise<void> {
    const m = await prisma.groupMoment.findUnique({ where: { id }, select: { groupId: true, senderPlayerId: true, withdrawnAt: true } });
    if (!m) return;
    if (m.senderPlayerId !== playerId) {
        const me = await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId: m.groupId, playerId } }, select: { role: true } });
        if (me?.role !== 'OWNER' && me?.role !== 'DEPUTY') fail('moment.forbidden', 403);
    }
    if (!m.withdrawnAt) await prisma.groupMoment.updateMany({ where: { id, withdrawnAt: null }, data: { withdrawnAt: new Date() } });
}

/** "Báo cáo": keeps a copy of the moment's data; the sender is not told who. */
export async function reportMoment(playerId: string, id: string, reason: ReportReason): Promise<void> {
    const m = await prisma.groupMoment.findUnique({
        where: { id },
        select: { groupId: true, senderPlayerId: true, kind: true, gameSlug: true, score: true, note: true, chipPose: true, scene: true, createdAt: true, sender: { select: { nickname: true } } },
    });
    if (!m) fail('moment.expired', 410);
    if (m!.senderPlayerId === playerId) fail('moment.forbidden', 403);
    await member(m!.groupId, playerId);
    const snapshot = {
        kind: m!.kind,
        gameSlug: m!.gameSlug,
        score: m!.score === null ? null : Number(m!.score),
        note: m!.note,
        chipPose: m!.chipPose,
        scene: m!.scene,
        nickname: m!.sender.nickname,
        sentAt: m!.createdAt.toISOString(),
    };
    await prisma.$executeRaw`
        INSERT INTO "GroupMomentReport" ("momentId", "groupId", "reporterPlayerId", "reportedPlayerId", "reason", "snapshot")
        VALUES (${id}::uuid, ${m!.groupId}::uuid, ${playerId}::uuid, ${m!.senderPlayerId}::uuid, ${reason}, ${JSON.stringify(snapshot)}::jsonb)
        ON CONFLICT ("momentId", "reporterPlayerId") WHERE "momentId" IS NOT NULL DO NOTHING`;
}

/** "Ẩn khoảnh khắc của X": from a moment, so the viewer never needs the sender's id. */
export async function muteSender(playerId: string, momentId: string): Promise<void> {
    const m = await prisma.groupMoment.findUnique({ where: { id: momentId }, select: { groupId: true, senderPlayerId: true } });
    if (!m) fail('moment.expired', 410);
    if (m!.senderPlayerId === playerId) fail('moment.forbidden', 403);
    await member(m!.groupId, playerId);
    await prisma.groupMomentMute.upsert({
        where: { groupId_playerId_mutedPlayerId: { groupId: m!.groupId, playerId, mutedPlayerId: m!.senderPlayerId } },
        create: { groupId: m!.groupId, playerId, mutedPlayerId: m!.senderPlayerId },
        update: {},
    });
}

export async function unmute(playerId: string, groupId: string, mutedPlayerId: string): Promise<void> {
    await prisma.groupMomentMute.deleteMany({ where: { groupId, playerId, mutedPlayerId } });
}

export async function setMomentsOff(playerId: string, groupId: string, momentsOff: boolean): Promise<void> {
    await member(groupId, playerId);
    await prisma.friendGroupMember.update({ where: { groupId_playerId: { groupId, playerId } }, data: { momentsOff } });
}

// ─── Admin ──────────────────────────────────────────────────────────────────────


export async function listReports(status: 'PENDING' | 'ALL'): Promise<MomentReportRow[]> {
    const rows = await prisma.groupMomentReport.findMany({
        where: status === 'PENDING' ? { status: 'PENDING' } : {},
        orderBy: { createdAt: 'asc' },
        take: 100,
        select: {
            id: true, reason: true, status: true, createdAt: true, snapshot: true, reportedPlayerId: true,
            group: { select: { name: true } },
            reported: { select: { momentsBlockedUntil: true, _count: { select: { momentReportsGot: { where: { createdAt: { gt: new Date(Date.now() - 30 * 86_400_000) } } } } } } },
        },
    });
    return rows.map((r) => ({
        id: r.id,
        reason: r.reason as ReportReason,
        status: r.status as MomentReportRow['status'],
        createdAt: r.createdAt.toISOString(),
        group: r.group.name,
        snapshot: (r.snapshot ?? {}) as Record<string, unknown>,
        reportedCount: r.reported._count.momentReportsGot,
        blockedUntil: r.reported.momentsBlockedUntil?.toISOString() ?? null,
        reportedPlayerId: r.reportedPlayerId,
    }));
}

/** Handle a report; `blockDays` (1–30) also blocks the sender from sending moments that long. */
export async function resolveReport(adminUserId: string, id: string, status: 'RESOLVED' | 'DISMISSED', blockDays?: number): Promise<void> {
    const report = await prisma.groupMomentReport.findUnique({ where: { id }, select: { reportedPlayerId: true } });
    if (!report) fail('moment.missing', 404);
    await prisma.$transaction([
        prisma.groupMomentReport.update({ where: { id }, data: { status, resolvedAt: new Date(), resolvedByUserId: adminUserId } }),
        ...(blockDays
            ? [prisma.player.update({ where: { id: report!.reportedPlayerId }, data: { momentsBlockedUntil: new Date(Date.now() + blockDays * 86_400_000) } })]
            : []),
    ]);
}
