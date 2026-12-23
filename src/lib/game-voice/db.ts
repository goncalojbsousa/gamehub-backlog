/**
 * Góp ý theo từng game: every query (docs/nghiep-vu/95-gop-y-theo-game.md). No auth or cache imports,
 * so the tests run it on a Postgres with all migrations (tests/player/game-voice.test.ts).
 * Nothing here ever returns a sender, an account or a time of a tap: only totals.
 */
import { prisma } from '@/src/lib/prisma';
import type { GameVoice, IdeaChange, IdeaInput, IdeaStatus, TagInput, TagKind, VoiceIdea, VoiceTag } from './rules';
import { sortIdeas } from './rules';

interface TagRow { id: bigint; gameSlug: string | null; code: string | null; kind: string; label: string; labelEn: string | null; active: boolean; n: number }

const tagRows = (slug: string) => prisma.$queryRaw<TagRow[]>`
    SELECT t."id", t."gameSlug", t."code", t."kind", t."label", t."labelEn", t."active", coalesce(x.n, 0)::int AS n
      FROM "GameFeedbackTag" t
      LEFT JOIN (SELECT "tagId", count(*) AS n FROM "GameFeedbackTap" WHERE "gameSlug" = ${slug} GROUP BY "tagId") x ON x."tagId" = t."id"
     WHERE t."gameSlug" IS NULL OR t."gameSlug" = ${slug}
     ORDER BY (t."gameSlug" IS NULL), t."id"`;

const view = (t: TagRow): VoiceTag => ({ id: t.id.toString(), code: t.code, kind: t.kind as TagKind, label: t.label, labelEn: t.labelEn, count: t.n });

export async function readIdeas(slug: string): Promise<VoiceIdea[]> {
    const rows = await prisma.gameIdea.findMany({
        where: { gameSlug: slug },
        orderBy: { createdAt: 'desc' },
        take: 60,
        select: {
            id: true, title: true, titleEn: true, status: true, reason: true, reasonEn: true,
            update: { select: { id: true, title: true, createdAt: true } }, _count: { select: { votes: true } },
        },
    });
    return sortIdeas(
        rows.map((r) => ({
            id: r.id.toString(),
            title: r.title,
            titleEn: r.titleEn,
            status: r.status as IdeaStatus,
            reason: r.reason,
            reasonEn: r.reasonEn,
            votes: r._count.votes,
            update: r.update ? { id: r.update.id.toString(), title: r.update.title, createdAt: r.update.createdAt.toISOString() } : null,
        }))
    );
}

/** What the page of one game shows: the active tags and the ideas, with totals. */
export async function readVoice(slug: string): Promise<GameVoice> {
    const [tags, ideas] = await Promise.all([tagRows(slug), readIdeas(slug)]);
    return { tags: tags.filter((t) => t.active).map(view), ideas };
}

export type TapError = 'rate' | 'unknown' | 'closed';
export type TapResult = { ok: true; count: number } | { ok: false; error: TapError };

const ERRORS: Array<[string, TapError]> = [['.rate', 'rate'], ['game_tap.tag', 'unknown'], ['game_vote.closed', 'closed']];
/** The guard's refusal as a result; anything else is a real failure and is thrown on. */
function refused(error: unknown): TapResult {
    const text = error instanceof Error ? error.message : '';
    const hit = /game_(tap|vote)\./.test(text) ? ERRORS.find(([mark]) => text.includes(mark)) : undefined;
    if (!hit) throw error;
    return { ok: false, error: hit[1] };
}

/** One tap on a tag. A second tap from the same sender that day is accepted and not counted again. */
export async function tapTag(gameSlug: string, tagId: string, senderKey: string): Promise<TapResult> {
    const id = BigInt(tagId);
    try {
        await prisma.$executeRaw`
            INSERT INTO "GameFeedbackTap" ("tagId", "gameSlug", "senderKey") VALUES (${id}, ${gameSlug}, ${senderKey})
            ON CONFLICT DO NOTHING`;
    } catch (error) {
        return refused(error);
    }
    return { ok: true, count: await prisma.gameFeedbackTap.count({ where: { gameSlug, tagId: id } }) };
}

/** "+1 Mình cũng muốn": once per account, or once per sender for a guest. */
export async function voteIdea(ideaId: string, userId: string | null, senderKey: string): Promise<TapResult> {
    const id = BigInt(ideaId);
    try {
        await prisma.$executeRaw`
            INSERT INTO "GameIdeaVote" ("ideaId", "userId", "senderKey") VALUES (${id}, ${userId}::uuid, ${senderKey})
            ON CONFLICT DO NOTHING`;
    } catch (error) {
        return refused(error);
    }
    return { ok: true, count: await prisma.gameIdeaVote.count({ where: { ideaId: id } }) };
}

/** The ideas of one game this account already wants, so a second device shows them as done. */
export async function votedIdeas(userId: string, gameSlug: string): Promise<string[]> {
    const rows = await prisma.gameIdeaVote.findMany({ where: { userId, idea: { gameSlug } }, select: { ideaId: true } });
    return rows.map((r) => r.ideaId.toString());
}

// ─── "Góp ý của tôi" (doc 62) ────────────────────────────────────────────────

export interface MyIdea {
    id: string;
    gameSlug: string;
    title: string;
    titleEn: string | null;
    status: IdeaStatus;
    reason: string | null;
    reasonEn: string | null;
    update: { id: string; title: string } | null;
    unread: boolean;
}

/** The ideas this account tapped "+1" on: news first, then the newest. */
export async function myIdeas(userId: string): Promise<MyIdea[]> {
    const rows = await prisma.gameIdeaVote.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: {
            seenAt: true,
            idea: { select: { id: true, gameSlug: true, title: true, titleEn: true, status: true, reason: true, reasonEn: true, changedAt: true, update: { select: { id: true, title: true } } } },
        },
    });
    return rows
        .map(({ seenAt, idea }) => ({
            id: idea.id.toString(),
            gameSlug: idea.gameSlug,
            title: idea.title,
            titleEn: idea.titleEn,
            status: idea.status as IdeaStatus,
            reason: idea.reason,
            reasonEn: idea.reasonEn,
            update: idea.update ? { id: idea.update.id.toString(), title: idea.update.title } : null,
            unread: Boolean(idea.changedAt && idea.changedAt > seenAt),
        }))
        .sort((a, b) => Number(b.unread) - Number(a.unread))
        .slice(0, 50);
}

export async function unreadIdeas(userId: string): Promise<number> {
    const [row] = await prisma.$queryRaw<{ n: number }[]>`
        SELECT count(*)::int AS n FROM "GameIdeaVote" v JOIN "GameIdea" i ON i."id" = v."ideaId"
         WHERE v."userId" = ${userId}::uuid AND i."changedAt" > v."seenAt"`;
    return row?.n ?? 0;
}

export async function markIdeasSeen(userId: string): Promise<void> {
    await prisma.$executeRaw`
        UPDATE "GameIdeaVote" v SET "seenAt" = now() FROM "GameIdea" i
         WHERE i."id" = v."ideaId" AND v."userId" = ${userId}::uuid AND i."changedAt" > v."seenAt"`;
}

/** "+1" behind each post of the Bảng tin, by post id. */
export async function votesByUpdate(): Promise<Map<string, number>> {
    const rows = await prisma.$queryRaw<{ id: bigint; n: number }[]>`
        SELECT i."updateId" AS id, count(v."id")::int AS n FROM "GameIdea" i JOIN "GameIdeaVote" v ON v."ideaId" = i."id"
         WHERE i."updateId" IS NOT NULL GROUP BY i."updateId"`;
    return new Map(rows.map((r) => [r.id.toString(), r.n]));
}

/** The idea behind a share link. */
export async function ideaById(id: number): Promise<{ id: string; gameSlug: string; title: string; status: IdeaStatus; votes: number } | null> {
    if (!Number.isSafeInteger(id) || id < 1) return null;
    const r = await prisma.gameIdea.findUnique({ where: { id: BigInt(id) }, select: { id: true, gameSlug: true, title: true, status: true, _count: { select: { votes: true } } } });
    return r ? { id: r.id.toString(), gameSlug: r.gameSlug, title: r.title, status: r.status as IdeaStatus, votes: r._count.votes } : null;
}

// ─── Admin ───────────────────────────────────────────────────────────────────

export interface AdminTag extends VoiceTag {
    /** Written for this game; a common tag cannot be changed from one game. */
    own: boolean;
    active: boolean;
}

export async function adminVoice(slug: string): Promise<{ tags: AdminTag[]; ideas: VoiceIdea[] }> {
    const [tags, ideas] = await Promise.all([tagRows(slug), readIdeas(slug)]);
    return { tags: tags.map((t) => ({ ...view(t), own: t.gameSlug !== null, active: t.active })), ideas };
}

/** Games with taps or ideas, the most active first: where the admin starts. */
export async function activeGames(): Promise<{ slug: string; taps: number; ideas: number; votes: number }[]> {
    return prisma.$queryRaw`
        WITH t AS (SELECT "gameSlug" AS slug, count(*)::int AS taps FROM "GameFeedbackTap" GROUP BY 1),
             i AS (SELECT i."gameSlug" AS slug, count(DISTINCT i."id")::int AS ideas, count(v."id")::int AS votes
                     FROM "GameIdea" i LEFT JOIN "GameIdeaVote" v ON v."ideaId" = i."id" GROUP BY 1)
        SELECT coalesce(t.slug, i.slug) AS slug, coalesce(t.taps, 0) AS taps, coalesce(i.ideas, 0) AS ideas, coalesce(i.votes, 0) AS votes
          FROM t FULL JOIN i ON i.slug = t.slug
         ORDER BY coalesce(t.taps, 0) + coalesce(i.votes, 0) DESC, 1 LIMIT 40`;
}

export async function createTag(input: TagInput): Promise<string> {
    return (await prisma.gameFeedbackTag.create({ data: input, select: { id: true } })).id.toString();
}

/** Show or hide one game's own tag (its count stays). Returns the game, or null: a common tag is not one game's to hide. */
export async function setTagActive(id: string, active: boolean): Promise<string | null> {
    const tag = await prisma.gameFeedbackTag.findUnique({ where: { id: BigInt(id) }, select: { gameSlug: true } });
    if (!tag?.gameSlug) return null;
    await prisma.gameFeedbackTag.update({ where: { id: BigInt(id) }, data: { active } });
    return tag.gameSlug;
}

export async function createIdea(input: IdeaInput): Promise<string> {
    return (await prisma.gameIdea.create({ data: input, select: { id: true } })).id.toString();
}

export async function changeIdea(id: string, { updateId, ...change }: IdeaChange): Promise<string> {
    const row = await prisma.gameIdea.update({
        where: { id: BigInt(id) },
        data: { ...change, ...(updateId !== undefined ? { updateId: updateId === null ? null : BigInt(updateId) } : {}) },
        select: { gameSlug: true },
    });
    return row.gameSlug;
}

export async function deleteIdea(id: string): Promise<string> {
    return (await prisma.gameIdea.delete({ where: { id: BigInt(id) }, select: { gameSlug: true } })).gameSlug;
}

export async function gamesOfUpdate(updateId: string): Promise<string[]> {
    const rows = await prisma.gameIdea.findMany({ where: { updateId: BigInt(updateId) }, distinct: ['gameSlug'], select: { gameSlug: true } });
    return rows.map((r) => r.gameSlug);
}
