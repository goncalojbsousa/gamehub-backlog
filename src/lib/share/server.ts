/**
 * C1/C2 · Share links, referral visits and challenges, server side.
 * No auth imports here (tsx smoke tests load it directly); routes resolve the
 * writer and pass the player id in.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md C1, C2.
 */

import { prisma } from '@/src/lib/prisma';
import { shareNickname } from '@/src/lib/auth/public-username';
import { validRecapYear } from '@/src/lib/recap/window';
import { sharedNews } from '@/src/lib/news/articles';
import { shareableStage } from './journey';
import { shareableMoment } from '@/src/lib/astro/server';
import { shareableChapter } from '@/src/lib/love-season/server';
import { ideaById } from '@/src/lib/game-voice/db';
import { shareableRun } from '@/src/lib/astro/orbit-lab-server';
import { recapStaysPrivate } from '@/src/lib/recap/server';
import { shareablePassport } from '@/src/lib/year-passport/server';

export const SHARE_KINDS = ['GAME', 'RESULT', 'CHALLENGE', 'RECAP', 'PLAN', 'JOURNEY', 'ASTRO', 'ORBIT', 'SEASON', 'IDEA', 'PASSPORT'] as const;
export const SHARE_CHANNELS = ['zalo', 'messenger', 'facebook', 'tiktok', 'copy', 'native', 'qr'] as const;
export type ShareKind = (typeof SHARE_KINDS)[number];
export type ShareChannel = (typeof SHARE_CHANNELS)[number];

export const CHALLENGE_DAYS = 7;
/** New links one player may store in ten minutes. The device keeps the rest and sends them later (doc 115). */
export const SHARE_LIMIT = 30;
export const SHARE_LIMIT_MS = 10 * 60_000;
/** A visitor counts as invited only if their player is this new and has not played. */
export const NEW_VISITOR_MS = 10 * 60_000;
/** Shown for guests, and for accounts without a self-chosen username (never the real name). */
export const DEFAULT_NICKNAME = null;

export type ShareError = 'share.taken' | 'share.too_many' | 'share.score_unverified' | 'share.game_required' | 'share.recap_year' | 'share.recap_minor' | 'share.journey_stage' | 'share.astro_moment' | 'share.orbit_run' | 'share.season_chapter' | 'share.game_idea' | 'share.news_article' | 'share.passport';

export interface ShareInput {
    code: string;
    kind: ShareKind;
    channel: ShareChannel;
    gameSlug?: string;
    score?: number;
}

/**
 * Store a share link, idempotent by code. A challenge must carry a score the
 * server has seen this player reach in a synced, unflagged round of that game.
 */
export async function createShareLink(playerId: string, input: ShareInput): Promise<{ ok: true; expiresAt: Date | null } | { ok: false; error: ShareError }> {
    const existing = await prisma.shareLink.findUnique({ where: { code: input.code } });
    if (existing) {
        return existing.creatorPlayerId === playerId ? { ok: true, expiresAt: existing.expiresAt } : { ok: false, error: 'share.taken' };
    }
    const recent = await prisma.shareLink.count({ where: { creatorPlayerId: playerId, createdAt: { gt: new Date(Date.now() - SHARE_LIMIT_MS) } } });
    if (recent >= SHARE_LIMIT) return { ok: false, error: 'share.too_many' };
    if ((input.kind === 'CHALLENGE' || input.kind === 'RESULT') && !input.gameSlug) return { ok: false, error: 'share.game_required' };
    // Bài Viết từ Chip: a GAME link with a number is an article's (src/lib/news/articles.ts), of that same game.
    if (input.kind === 'GAME' && input.score !== undefined) {
        const news = sharedNews({ kind: 'GAME', score: input.score });
        if (!news || (news.game ?? undefined) !== input.gameSlug) return { ok: false, error: 'share.news_article' };
    }
    // B5: a recap link names its year in `score`; the card is built from it.
    if (input.kind === 'RECAP' && (input.score === undefined || !validRecapYear(input.score))) return { ok: false, error: 'share.recap_year' };
    if (input.kind === 'RECAP' && (await recapStaysPrivate(playerId))) return { ok: false, error: 'share.recap_minor' };
    // H1 · J3: a journey card names a completed stage of a ship the player is on, in `score`.
    if (input.kind === 'JOURNEY' && (input.gameSlug || input.score === undefined || input.score < 1 || !(await shareableStage(playerId, input.score)))) {
        return { ok: false, error: 'share.journey_stage' };
    }
    // A2: a moment card names the player's own "AstroPresence" row in `score`.
    if (input.kind === 'ASTRO' && (input.gameSlug || input.score === undefined || input.score < 1 || !(await shareableMoment(playerId, input.score)))) {
        return { ok: false, error: 'share.astro_moment' };
    }
    // "Mùa Giáng Sinh": a card names a chapter (1..3) the player completed.
    if (input.kind === 'SEASON' && (input.gameSlug || input.score === undefined || !(await shareableChapter(playerId, input.score)))) {
        return { ok: false, error: 'share.season_chapter' };
    }
    // Góp ý theo từng game (doc 95): a card names an idea the Game9K team wrote, in `score`.
    if (input.kind === 'IDEA' && (input.gameSlug || input.score === undefined || !(await ideaById(input.score)))) {
        return { ok: false, error: 'share.game_idea' };
    }
    // Phòng thí nghiệm quỹ đạo: an orbit card names the player's own "OrbitLabRun" row in `score`.
    if (input.kind === 'ORBIT' && (input.gameSlug || input.score === undefined || input.score < 1 || !(await shareableRun(playerId, input.score)))) {
        return { ok: false, error: 'share.orbit_run' };
    }
    // Hộ chiếu Game9K (doc 136): names its year in `score`; only a known adult's passport goes public.
    if (input.kind === 'PASSPORT' && (input.gameSlug || input.score === undefined || !(await shareablePassport(playerId, input.score)))) {
        return { ok: false, error: 'share.passport' };
    }

    let expiresAt: Date | null = null;
    if (input.kind === 'CHALLENGE') {
        if (input.score === undefined) return { ok: false, error: 'share.score_unverified' };
        const seen = await prisma.$queryRaw<Array<{ n: bigint }>>`
            SELECT count(*) AS n FROM "PlayEvent" e
             WHERE e."playerId" = ${playerId}::uuid -- re-keyed on merge, so a guest's rounds count too
               AND e."type" = 'ROUND_END' AND e."gameSlug" = ${input.gameSlug!}
               AND e."score" = ${BigInt(input.score)} AND (e."flags" & 2) = 0`;
        if (Number(seen[0]?.n ?? 0) === 0) return { ok: false, error: 'share.score_unverified' };
        expiresAt = new Date(Date.now() + CHALLENGE_DAYS * 86_400_000);
    }

    await prisma.$executeRaw`
        INSERT INTO "ShareLink" ("code", "kind", "creatorPlayerId", "channel", "gameSlug", "score", "expiresAt")
        VALUES (${input.code}, ${input.kind}, ${playerId}::uuid, ${input.channel}, ${input.gameSlug ?? null},
                ${input.score === undefined ? null : BigInt(input.score)}, ${expiresAt})
        ON CONFLICT ("code") DO NOTHING`;
    const row = await prisma.shareLink.findUnique({ where: { code: input.code }, select: { creatorPlayerId: true, expiresAt: true } });
    return row?.creatorPlayerId === playerId ? { ok: true, expiresAt: row.expiresAt } : { ok: false, error: 'share.taken' };
}

export interface ShareView {
    code: string;
    kind: ShareKind;
    gameSlug: string | null;
    score: number | null;
    expiresAt: string | null;
    expired: boolean;
    /** Creator's self-chosen username, or null ("Bạn của bạn"). */
    nickname: string | null;
    scoreOrder: 'ASC' | 'DESC';
}

export async function readShare(code: string): Promise<ShareView | null> {
    const link = await prisma.shareLink.findUnique({
        where: { code },
        include: { creator: { select: { user: { select: { username: true, name: true, birthYear: true } } } } },
    });
    if (!link) return null;
    const curation = link.gameSlug
        ? await prisma.gameCuration.findUnique({ where: { gameSlug: link.gameSlug }, select: { scoreOrder: true } })
        : null;
    return {
        code: link.code,
        kind: link.kind as ShareKind,
        gameSlug: link.gameSlug,
        score: link.score === null ? null : Number(link.score),
        expiresAt: link.expiresAt?.toISOString() ?? null,
        expired: Boolean(link.expiresAt && link.expiresAt.getTime() < Date.now()),
        nickname: shareNickname(link.creator.user) ?? DEFAULT_NICKNAME,
        scoreOrder: curation?.scoreOrder === 'ASC' ? 'ASC' : 'DESC',
    };
}

export type VisitOutcome = 'referred' | 'not_new' | 'self' | 'already_referred';

/**
 * Count an open of /s/{code}; record the visitor as invited (first touch)
 * when their player is a brand-new guest with no play yet.
 */
export async function recordVisit(playerId: string | null, code: string): Promise<VisitOutcome | null> {
    const link = await prisma.shareLink.findUnique({ where: { code }, select: { creatorPlayerId: true } });
    if (!link) return null;
    await prisma.$executeRaw`UPDATE "ShareLink" SET "openCount" = "openCount" + 1 WHERE "code" = ${code}`;
    if (!playerId) return 'not_new';
    if (playerId === link.creatorPlayerId) return 'self';
    const player = await prisma.player.findUnique({ where: { id: playerId }, select: { status: true, createdAt: true } });
    if (!player || player.status !== 'GUEST' || Date.now() - player.createdAt.getTime() > NEW_VISITOR_MS) return 'not_new';
    const played = await prisma.playEvent.findFirst({ where: { playerId }, select: { id: true } });
    if (played) return 'not_new';
    const inserted = await prisma.$executeRaw`
        INSERT INTO "Referral" ("shareCode", "inviteePlayerId") VALUES (${code}, ${playerId}::uuid)
        ON CONFLICT ("inviteePlayerId") DO NOTHING`;
    return inserted > 0 ? 'referred' : 'already_referred';
}

export interface AttemptView {
    bestScore: number | null;
    rounds: number;
}

export async function readAttempt(code: string, playerId: string): Promise<AttemptView | null> {
    const a = await prisma.challengeAttempt.findUnique({ where: { shareCode_playerId: { shareCode: code, playerId } } });
    return a ? { bestScore: a.bestScore === null ? null : Number(a.bestScore), rounds: a.rounds } : null;
}

/** "Nhận thách đấu": rounds of the game from now on count toward this challenge. */
export async function acceptChallenge(code: string, playerId: string): Promise<'ok' | 'not_found' | 'expired' | 'own'> {
    const link = await prisma.shareLink.findUnique({ where: { code }, select: { kind: true, expiresAt: true, creatorPlayerId: true } });
    if (!link || link.kind !== 'CHALLENGE') return 'not_found';
    if (link.expiresAt && link.expiresAt.getTime() < Date.now()) return 'expired';
    if (link.creatorPlayerId === playerId) return 'own';
    await prisma.$executeRaw`
        INSERT INTO "ChallengeAttempt" ("shareCode", "playerId") VALUES (${code}, ${playerId}::uuid)
        ON CONFLICT ("shareCode", "playerId") DO NOTHING`;
    return 'ok';
}

export interface MyChallenges {
    sent: Array<{ code: string; gameSlug: string; score: number; expiresAt: string | null; takers: number; beatenBy: number }>;
    taken: Array<{ code: string; gameSlug: string; score: number; expiresAt: string | null; myBest: number | null; nickname: string | null; scoreOrder: 'ASC' | 'DESC' }>;
}

/** C2 history: challenges this player sent, and those they accepted. */
export async function myChallenges(playerId: string, limit = 50): Promise<MyChallenges> {
    const sent = await prisma.$queryRaw<
        Array<{ code: string; gameSlug: string; score: bigint; expiresAt: Date | null; takers: bigint; beatenBy: bigint }>
    >`
        SELECT l."code", l."gameSlug", l."score", l."expiresAt",
               count(a."playerId") AS takers,
               count(a."playerId") FILTER (WHERE a."bestScore" IS NOT NULL AND
                   CASE WHEN coalesce(c."scoreOrder", 'DESC') = 'ASC' THEN a."bestScore" < l."score" ELSE a."bestScore" > l."score" END) AS "beatenBy"
          FROM "ShareLink" l
          LEFT JOIN "ChallengeAttempt" a ON a."shareCode" = l."code"
          LEFT JOIN "GameCuration" c ON c."gameSlug" = l."gameSlug"
         WHERE l."creatorPlayerId" = ${playerId}::uuid AND l."kind" = 'CHALLENGE'
         GROUP BY l."code", l."gameSlug", l."score", l."expiresAt", l."createdAt"
         ORDER BY l."createdAt" DESC
         LIMIT ${limit}`;
    const taken = await prisma.challengeAttempt.findMany({
        where: { playerId },
        orderBy: { lastAt: 'desc' },
        take: limit,
        include: { shareLink: { include: { creator: { select: { user: { select: { username: true, name: true, birthYear: true } } } } } } },
    });
    const orders = new Map(
        (
            await prisma.gameCuration.findMany({
                where: { gameSlug: { in: taken.map((a) => a.shareLink.gameSlug).filter((s): s is string => Boolean(s)) } },
                select: { gameSlug: true, scoreOrder: true },
            })
        ).map((c) => [c.gameSlug, c.scoreOrder])
    );
    return {
        sent: sent.map((r) => ({
            code: r.code,
            gameSlug: r.gameSlug,
            score: Number(r.score),
            expiresAt: r.expiresAt?.toISOString() ?? null,
            takers: Number(r.takers),
            beatenBy: Number(r.beatenBy),
        })),
        taken: taken
            .filter((a) => a.shareLink.gameSlug && a.shareLink.score !== null)
            .map((a) => ({
                code: a.shareCode,
                gameSlug: a.shareLink.gameSlug!,
                score: Number(a.shareLink.score),
                expiresAt: a.shareLink.expiresAt?.toISOString() ?? null,
                myBest: a.bestScore === null ? null : Number(a.bestScore),
                nickname: shareNickname(a.shareLink.creator.user),
                scoreOrder: orders.get(a.shareLink.gameSlug!) === 'ASC' ? 'ASC' : 'DESC',
            })),
    };
}
