import { createHash, randomBytes } from 'crypto';
import { prisma } from '@/src/lib/prisma';
import {
    PARTICIPATION_DAILY_CAP,
    PARTICIPATION_POINTS_PER_GAME_DAY,
    utcDayValue,
    levelForXp,
} from './rules';
import type { GameTarget } from '@/src/lib/gameTarget';
import { isPlayComboId, targetFrom } from '@/src/lib/gameTarget';

/**
 * The family (parent) view — the server side.
 *
 * This follows the product decisions already written for the sibling portal
 * (`giochi-playcombo/docs/family-progress-prototype.md`), carried over as-is:
 *
 *  - **13+ and opt-in first.** A player only has a family presence after
 *    calling opt-in. Nothing is recorded before that, and opting out deletes
 *    the player's family data (links, invites, participation, suggestions,
 *    dismissals).
 *  - **Participation is not completion.** Opening an arcade game is a *start*:
 *    at most one participation point per game per UTC day, ten per day, in its
 *    own table. There is no "completion" metric because no trusted completion
 *    signal exists yet.
 *  - **Invites are one-use bearer codes.** Only the SHA-256 hash is stored; the
 *    raw code is returned once to the issuer, expires in 24 h, and must never
 *    be put in a URL, analytics or logs.
 *  - **Suggestions are suggestions.** A parent can propose a game; the player
 *    can dismiss it. A dismissal suppresses that exact game across all of the
 *    player's links (so re-linking cannot re-deliver it) and the parent cannot
 *    read the suppression list.
 *  - **Pausing sharing is per link.** A player can stop activity sharing
 *    without unlinking; the parent then sees "paused", not the data.
 */

export const INVITE_TTL_MS = 24 * 60 * 60 * 1000;
export const MAX_PENDING_SUGGESTIONS_PER_LINK = 20;
export const NICKNAME_MAX = 40;

// A base32 alphabet without 0/O/1/I, so a code read aloud or typed off a screen
// is unambiguous.
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

function generateCode(): string {
    const bytes = randomBytes(8);
    let raw = '';
    for (let i = 0; i < 8; i++) raw += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    return `${raw.slice(0, 4)}-${raw.slice(4)}`;
}

/** Normalise then hash: case and dashes do not matter to the user. */
export function hashInviteCode(code: string): string {
    const normalised = code.toUpperCase().replace(/[^A-Z0-9]/g, '');
    return createHash('sha256').update(normalised).digest('hex');
}

export function normaliseNickname(value: unknown): string | null {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim().replace(/\s+/g, ' ');
    if (trimmed.length < 1 || trimmed.length > NICKNAME_MAX) return null;
    return trimmed;
}

// ---------------------------------------------------------------------------
// Opt-in / opt-out
// ---------------------------------------------------------------------------

export async function getFamilyProfile(userId: string) {
    return prisma.familyProfile.findUnique({ where: { userId } });
}

/**
 * Opt the player in. Idempotent: calling it again while opted in keeps the
 * existing epoch (bumping it would strand valid invitations for no reason).
 */
export async function optIn(userId: string) {
    const existing = await prisma.familyProfile.findUnique({ where: { userId } });
    if (existing) return existing;
    return prisma.familyProfile.create({ data: { userId, epoch: 1, consent: 'v1' } });
}

/**
 * Opt out: delete everything the family feature stored about this player, in
 * one transaction. Links where the player is either side are removed (the
 * relation cascades suggestions), outstanding invitations issued by the player
 * are invalidated, participation and dismissals go too.
 */
export async function optOut(userId: string) {
    return prisma.$transaction(async (tx) => {
        const links = await tx.familyLink.findMany({
            where: { OR: [{ playerId: userId }, { parentId: userId }] },
            select: { id: true },
        });
        if (links.length > 0) {
            await tx.familySuggestion.deleteMany({ where: { linkId: { in: links.map((l) => l.id) } } });
        }
        await tx.familyLink.deleteMany({
            where: { OR: [{ playerId: userId }, { parentId: userId }] },
        });
        await tx.familyInvite.deleteMany({ where: { issuedById: userId, usedAt: null } });
        await tx.familyParticipation.deleteMany({ where: { userId } });
        await tx.familyDismissal.deleteMany({ where: { playerId: userId } });
        await tx.familySuggestion.deleteMany({ where: { OR: [{ playerId: userId }, { parentId: userId }] } });
        await tx.familyProfile.deleteMany({ where: { userId } });
    });
}

// ---------------------------------------------------------------------------
// Invites
// ---------------------------------------------------------------------------

export type InviteRole = 'PLAYER' | 'PARENT';

/**
 * The issuer's live, re-displayable invite: unused, unexpired, and created
 * after raw codes started being kept alongside their hash.
 *
 * Returned by the links payload so a reload shows the SAME code + QR for the
 * whole 24 h instead of forcing a fresh generation (which used to be the only
 * way to see a code again, because only the hash was stored).
 */
export async function getActiveInvite(userId: string): Promise<{ code: string; expiresAt: Date } | null> {
    const active = await prisma.familyInvite.findFirst({
        where: { issuedById: userId, usedAt: null, expiresAt: { gt: new Date() }, code: { not: null } },
        orderBy: { expiresAt: 'desc' },
        select: { code: true, expiresAt: true },
    });
    return active?.code ? { code: active.code, expiresAt: active.expiresAt } : null;
}

export async function createInvite(params: {
    userId: string;
    role: InviteRole;
    nickname: string;
}): Promise<{ code: string; expiresAt: Date } | { error: 'not-opted-in' }> {
    // A player must be opted in before issuing an invite; a parent does not
    // need a FamilyProfile (they are not sharing anything).
    if (params.role === 'PLAYER') {
        const profile = await getFamilyProfile(params.userId);
        if (!profile) return { error: 'not-opted-in' };
    }

    // Get-or-create: while a live code of the same role exists, issue THAT one
    // again instead of minting a new one. A code must survive its full 24 h -
    // regenerating on every click (or reload) rotated the shareable code and
    // broke the QR that was already handed out. Codes are never revoked, so
    // this also cannot kill a code someone is already holding.
    const active = await prisma.familyInvite.findFirst({
        where: {
            issuedById: params.userId,
            issuerRole: params.role,
            usedAt: null,
            expiresAt: { gt: new Date() },
            code: { not: null },
        },
        orderBy: { expiresAt: 'desc' },
        select: { code: true, expiresAt: true },
    });
    if (active?.code) return { code: active.code, expiresAt: active.expiresAt };

    // House-cleaning: a user never needs more than a handful of live codes.
    await prisma.familyInvite.deleteMany({
        where: { issuedById: params.userId, expiresAt: { lt: new Date() } },
    });

    const code = generateCode();
    const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
    await prisma.familyInvite.create({
        data: {
            codeHash: hashInviteCode(code),
            // Kept only while the invite is live so the issuer can re-open the
            // same code + QR for the full 24 h (see getActiveInvite).
            code,
            issuedById: params.userId,
            issuerRole: params.role,
            issuerNickname: params.nickname,
            expiresAt,
        },
    });
    return { code, expiresAt };
}

export type AcceptResult =
    | { ok: true; linkId: string; role: 'PLAYER' | 'PARENT' }
    | { ok: false; error: 'invalid' | 'expired' | 'used' | 'self' | 'already-linked' | 'not-opted-in' | 'player-not-opted-in' };

export async function acceptInvite(params: {
    userId: string;
    code: string;
    nickname: string;
}): Promise<AcceptResult> {
    const invite = await prisma.familyInvite.findUnique({
        where: { codeHash: hashInviteCode(params.code) },
    });
    if (!invite) return { ok: false, error: 'invalid' };
    if (invite.usedAt) return { ok: false, error: 'used' };
    if (invite.expiresAt.getTime() < Date.now()) return { ok: false, error: 'expired' };
    if (invite.issuedById === params.userId) return { ok: false, error: 'self' };

    const accepterIsPlayer = invite.issuerRole === 'PARENT';
    if (accepterIsPlayer) {
        const profile = await getFamilyProfile(params.userId);
        if (!profile) return { ok: false, error: 'not-opted-in' };
    } else {
        // The accepter is the parent, so the issuer (the player) must still be
        // opted in - an invite issued before the player opted out is dead.
        const issuerProfile = await getFamilyProfile(invite.issuedById);
        if (!issuerProfile) return { ok: false, error: 'player-not-opted-in' };
    }

    const playerId = accepterIsPlayer ? params.userId : invite.issuedById;
    const parentId = accepterIsPlayer ? invite.issuedById : params.userId;
    const playerNickname = accepterIsPlayer ? params.nickname : invite.issuerNickname;
    const parentNickname = accepterIsPlayer ? invite.issuerNickname : params.nickname;

    const existing = await prisma.familyLink.findUnique({
        where: { playerId_parentId: { playerId, parentId } },
        select: { id: true },
    });
    if (existing) return { ok: false, error: 'already-linked' };

    const link = await prisma.$transaction(async (tx) => {
        // Mark the invite used first: a double submit is caught by the
        // `usedAt: null` condition, not by a check-then-write race.
        const claimed = await tx.familyInvite.updateMany({
            where: { id: invite.id, usedAt: null },
            data: { usedAt: new Date(), usedById: params.userId },
        });
        if (claimed.count !== 1) throw new Error('invite-already-used');
        return tx.familyLink.create({
            data: { playerId, parentId, playerNickname, parentNickname },
        });
    }).catch((error: unknown) => {
        if (error instanceof Error && error.message === 'invite-already-used') return null;
        throw error;
    });
    if (!link) return { ok: false, error: 'used' };

    return { ok: true, linkId: link.id, role: accepterIsPlayer ? 'PLAYER' : 'PARENT' };
}

// ---------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------

export async function listLinks(userId: string) {
    const [asPlayer, asParent] = await Promise.all([
        prisma.familyLink.findMany({
            where: { playerId: userId },
            orderBy: { createdAt: 'desc' },
            include: { suggestions: { where: { state: 'PENDING' }, select: { id: true } } },
        }),
        prisma.familyLink.findMany({
            where: { parentId: userId },
            orderBy: { createdAt: 'desc' },
            include: { suggestions: { where: { state: 'PENDING' }, select: { id: true } } },
        }),
    ]);
    return {
        asPlayer: asPlayer.map((link) => ({
            id: link.id,
            parentNickname: link.parentNickname,
            sharePaused: link.sharePaused,
            createdAt: link.createdAt,
            pendingSuggestions: link.suggestions.length,
        })),
        asParent: asParent.map((link) => ({
            id: link.id,
            playerNickname: link.playerNickname,
            sharePaused: link.sharePaused,
            createdAt: link.createdAt,
            pendingSuggestions: link.suggestions.length,
        })),
    };
}

export async function setSharePaused(userId: string, linkId: string, paused: boolean) {
    const link = await prisma.familyLink.findUnique({ where: { id: linkId } });
    if (!link || link.playerId !== userId) return { ok: false as const, error: 'not-found' as const };
    await prisma.familyLink.update({ where: { id: linkId }, data: { sharePaused: paused } });
    return { ok: true as const, sharePaused: paused };
}

export async function unlink(userId: string, linkId: string) {
    const link = await prisma.familyLink.findUnique({ where: { id: linkId } });
    if (!link || (link.playerId !== userId && link.parentId !== userId)) {
        return { ok: false as const, error: 'not-found' as const };
    }
    const otherId = link.playerId === userId ? link.parentId : link.playerId;
    await prisma.$transaction(async (tx) => {
        await tx.familySuggestion.deleteMany({ where: { linkId } });
        await tx.familyLink.delete({ where: { id: linkId } });
        // Unlinking invalidates outstanding invitations created by either
        // participant, so a stale code cannot undo the player's decision.
        await tx.familyInvite.updateMany({
            where: { issuedById: { in: [userId, otherId] }, usedAt: null },
            data: { expiresAt: new Date(0) },
        });
    });
    return { ok: true as const };
}

// ---------------------------------------------------------------------------
// Participation
// ---------------------------------------------------------------------------

/**
 * Record a participation point for opening an arcade game.
 *
 * Called only when the player has opted in. One per game per UTC day (the
 * unique index is the arbiter; a repeat silently does nothing), capped at ten
 * points per day in code.
 */
export async function recordParticipation(userId: string, playComboId: string, now: Date = new Date()) {
    const profile = await getFamilyProfile(userId);
    if (!profile) return { recorded: false as const, reason: 'not-opted-in' as const };
    if (!isPlayComboId(playComboId)) return { recorded: false as const, reason: 'unknown-game' as const };

    const utcDay = utcDayValue(now);
    const already = await prisma.familyParticipation.findUnique({
        where: { userId_playComboId_utcDay: { userId, playComboId, utcDay } },
        select: { id: true },
    });
    if (already) return { recorded: false as const, reason: 'already-today' as const };

    const countToday = await prisma.familyParticipation.aggregate({
        where: { userId, utcDay },
        _sum: { points: true },
    });
    if ((countToday._sum.points ?? 0) >= PARTICIPATION_DAILY_CAP) {
        return { recorded: false as const, reason: 'daily-cap' as const };
    }

    try {
        await prisma.familyParticipation.create({
            data: { userId, playComboId, utcDay, points: PARTICIPATION_POINTS_PER_GAME_DAY },
        });
        return { recorded: true as const };
    } catch {
        // Unique index raced us: same as "already today".
        return { recorded: false as const, reason: 'already-today' as const };
    }
}

// ---------------------------------------------------------------------------
// Suggestions and dismissals
// ---------------------------------------------------------------------------

export async function suggestGame(params: {
    parentId: string;
    linkId: string;
    target: GameTarget;
    tone: 'gentle' | 'direct';
}): Promise<
    | { ok: true }
    | { ok: false; error: 'not-found' | 'unknown-game' | 'limit' | 'unavailable' }
> {
    const link = await prisma.familyLink.findUnique({ where: { id: params.linkId } });
    if (!link || link.parentId !== params.parentId) return { ok: false, error: 'not-found' };
    if (params.target.source === 'PLAYCOMBO' && !isPlayComboId(params.target.playComboId)) {
        return { ok: false, error: 'unknown-game' };
    }

    const source = params.target.source;
    const gameId = source === 'IGDB' ? params.target.gameId : null;
    const playComboId = source === 'PLAYCOMBO' ? params.target.playComboId : null;

    // The player's suppression list is checked here, server-side, and never
    // returned: the parent only learns that the game cannot be suggested.
    const dismissed = await prisma.familyDismissal.findFirst({
        where: {
            playerId: link.playerId,
            OR: [
                { source, gameId, playComboId },
            ],
        },
        select: { id: true },
    });
    if (dismissed) return { ok: false, error: 'unavailable' };

    const pending = await prisma.familySuggestion.count({
        where: { linkId: params.linkId, state: 'PENDING' },
    });
    if (pending >= MAX_PENDING_SUGGESTIONS_PER_LINK) return { ok: false, error: 'limit' };

    // A duplicate pending suggestion for the same game in this link is a no-op
    // (it does not bump the timestamp or re-notify).
    const duplicate = await prisma.familySuggestion.findFirst({
        where: { linkId: params.linkId, state: 'PENDING', source, gameId, playComboId },
        select: { id: true },
    });
    if (duplicate) return { ok: true };

    await prisma.familySuggestion.create({
        data: {
            linkId: params.linkId,
            parentId: params.parentId,
            playerId: link.playerId,
            source,
            gameId,
            playComboId,
            tone: params.tone,
            state: 'PENDING',
        },
    });
    return { ok: true };
}

export async function listSuggestionsForPlayer(playerId: string) {
    const rows = await prisma.familySuggestion.findMany({
        where: { playerId, state: 'PENDING' },
        orderBy: { createdAt: 'desc' },
        include: { link: { select: { parentNickname: true, sharePaused: true } } },
    });
    return rows.map((row) => ({
        id: row.id,
        parentNickname: row.link.parentNickname,
        source: row.source,
        gameId: row.gameId,
        playComboId: row.playComboId,
        tone: row.tone,
        createdAt: row.createdAt,
    }));
}

/**
 * Dismiss a suggestion. The game joins the player's suppression list (across
 * every link) and every matching pending suggestion is withdrawn.
 */
export async function dismissSuggestion(playerId: string, suggestionId: string) {
    const suggestion = await prisma.familySuggestion.findUnique({ where: { id: suggestionId } });
    if (!suggestion || suggestion.playerId !== playerId) {
        return { ok: false as const, error: 'not-found' as const };
    }
    await prisma.$transaction(async (tx) => {
        const existingDismissal = await tx.familyDismissal.findFirst({
            where: {
                playerId,
                source: suggestion.source,
                gameId: suggestion.gameId,
                playComboId: suggestion.playComboId,
            },
            select: { id: true },
        });
        if (!existingDismissal) {
            await tx.familyDismissal.create({
                data: {
                    playerId,
                    source: suggestion.source,
                    gameId: suggestion.gameId,
                    playComboId: suggestion.playComboId,
                },
            });
        }
        await tx.familySuggestion.updateMany({
            where: {
                playerId,
                state: 'PENDING',
                source: suggestion.source,
                gameId: suggestion.gameId,
                playComboId: suggestion.playComboId,
            },
            data: { state: 'DISMISSED' },
        });
    });
    return { ok: true as const };
}

/** Remove one game from the player's suppression list (does not re-send it). */
export async function restoreDismissed(playerId: string, input: { gameId?: unknown; playComboId?: unknown }) {
    const target = targetFrom(input);
    if (!target) return { ok: false as const, error: 'invalid' as const };
    const source = target.source;
    const gameId = source === 'IGDB' ? target.gameId : null;
    const playComboId = source === 'PLAYCOMBO' ? target.playComboId : null;
    await prisma.familyDismissal.deleteMany({
        where: { playerId, source, gameId, playComboId },
    });
    return { ok: true as const };
}

export async function listDismissed(playerId: string) {
    const rows = await prisma.familyDismissal.findMany({
        where: { playerId },
        orderBy: { createdAt: 'desc' },
    });
    return rows.map((row) => ({
        source: row.source,
        gameId: row.gameId,
        playComboId: row.playComboId,
        createdAt: row.createdAt,
    }));
}

// ---------------------------------------------------------------------------
// Parent overview (summary only — no raw session logs)
// ---------------------------------------------------------------------------

export async function parentOverview(parentId: string, linkId: string, now: Date = new Date()) {
    const link = await prisma.familyLink.findUnique({ where: { id: linkId } });
    if (!link || link.parentId !== parentId) return { ok: false as const, error: 'not-found' as const };

    if (link.sharePaused) {
        return {
            ok: true as const,
            overview: {
                linkId: link.id,
                playerNickname: link.playerNickname,
                sharePaused: true,
                createdAt: link.createdAt,
            },
        };
    }

    const playerId = link.playerId;
    const [statusRows, profile, participation, suggestionRows, thinkingRows] = await Promise.all([
        prisma.userGameStatus.findMany({
            where: { userId: playerId },
            select: { status: true, playComboId: true, gameId: true },
        }),
        prisma.gamificationProfile.findUnique({ where: { userId: playerId } }),
        prisma.familyParticipation.aggregate({
            where: { userId: playerId },
            _sum: { points: true },
            _count: { id: true },
        }),
        // All of this link's suggestions, so the parent can see how many are
        // pending and how many the player has dismissed (a count only - never
        // the suppression list itself). "Played after" is a suggestion whose
        // game the player has since moved to Playing/Played.
        prisma.familySuggestion.findMany({
            where: { linkId },
            select: { state: true, source: true, gameId: true, playComboId: true },
        }),
        prisma.xpLedgerEntry.findMany({
            where: { userId: playerId, eventType: 'THINKING_GAME_PLAYED' },
            select: { playComboId: true },
            distinct: ['playComboId'],
        }),
    ]);

    const stateCounts: Record<string, number> = {};
    for (const row of statusRows) {
        stateCounts[row.status] = (stateCounts[row.status] ?? 0) + 1;
    }

    // Map the player's current statuses by game key so a suggestion can be
    // matched without another query per suggestion.
    const playedKeys = new Set<string>();
    for (const row of statusRows) {
        if (row.status !== 'Playing' && row.status !== 'Played') continue;
        if (row.playComboId) playedKeys.add(`play:${row.playComboId}`);
        if (row.gameId) playedKeys.add(`igdb:${row.gameId}`);
    }

    let suggestionsDismissed = 0;
    let suggestionsPending = 0;
    let suggestionsPlayed = 0;
    for (const sug of suggestionRows) {
        if (sug.state === 'DISMISSED') suggestionsDismissed += 1;
        if (sug.state === 'PENDING') suggestionsPending += 1;
        const key = sug.source === 'PLAYCOMBO' ? `play:${sug.playComboId}` : `igdb:${sug.gameId}`;
        if (playedKeys.has(key)) suggestionsPlayed += 1;
    }

    return {
        ok: true as const,
        overview: {
            linkId: link.id,
            playerNickname: link.playerNickname,
            sharePaused: false,
            createdAt: link.createdAt,
            level: levelForXp(profile?.totalXp ?? 0),
            totalXp: profile?.totalXp ?? 0,
            currentStreak: profile?.currentStreak ?? 0,
            hp: profile?.hp ?? null,
            stateCounts,
            // "Game tư duy đã chơi": distinct arcade thinking games opened (not
            // minutes), matching the spec's wording for what a parent sees.
            thinkingGamesPlayed: thinkingRows.length,
            // Participation is a count of *starts*, not of completions.
            participationPoints: participation._sum.points ?? 0,
            participationStarts: participation._count.id,
            pendingSuggestions: suggestionsPending,
            suggestionsDismissed,
            suggestionsPlayed,
            asOf: now.toISOString(),
        },
    };
}
