/**
 * Reads and writes of the comments under an article (doc 140). Only the API routes and the nightly job reach
 * them. The database checks age, the daily limits and the review again (migration 20270203090000_news_comments).
 */
import { shareNickname } from '@/src/lib/auth/public-username';
import { isMinor } from '@/src/lib/player/age';
import { prisma } from '@/src/lib/prisma';
import {
    DROP_AFTER_DAYS,
    type AdminChange, type AdminComment, type CommentInput, type CommentStatus, type MyComments, type PublicComment, type ReportReason, type Said,
} from './rules';
import { screenText } from './screen';

const WRITER = { username: true, name: true, birthYear: true } as const;
type Writer = { username: string | null; name: string | null; birthYear: number | null };
const ROW = { id: true, preset: true, topic: true, body: true, lang: true, nickname: true, reply: true, createdAt: true } as const;
type Row = { id: bigint; preset: string | null; topic: string | null; body: string | null; lang: string | null; nickname: string | null; reply: string | null; createdAt: Date };

/** Free words need an account known to be 18 or older; no birth year counts as not known. */
const mayWrite = (u: Writer | null) => u?.birthYear != null && !isMinor(u.birthYear);
const said = (r: Pick<Row, 'preset' | 'topic' | 'body'>) => ({ preset: r.preset, topic: r.topic, body: r.body }) as Said;

const view = (r: Row, writer: Writer): PublicComment => ({
    ...said(r),
    id: r.id.toString(),
    lang: r.lang,
    // A nickname changed since the review was approved by nobody.
    name: r.nickname !== null && r.nickname === shareNickname(writer) ? r.nickname : null,
    day: new Date(r.createdAt.getTime() + 7 * 3_600_000).toISOString().slice(0, 10),
    reply: r.reply,
});

/** Approved ones only, newest first. A banned account's are left out. */
export async function publicComments(slug: string): Promise<PublicComment[]> {
    const rows = await prisma.newsComment.findMany({
        where: { newsSlug: slug, status: 'APPROVED', user: { isBanned: false } },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        take: 50,
        select: { ...ROW, user: { select: WRITER } },
    });
    // Free words of an account whose birth year was since corrected to under 18 are no longer shown.
    return rows.filter((r) => r.body === null || mayWrite(r.user)).map((r) => view(r, r.user));
}

/** What this account sent under one article, and what it may send. */
export async function myComments(userId: string, slug: string): Promise<MyComments> {
    const [user, rows] = await Promise.all([
        prisma.user.findUnique({ where: { id: userId }, select: WRITER }),
        prisma.newsComment.findMany({
            where: { newsSlug: slug, userId, status: { not: 'WITHDRAWN' } },
            orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
            take: 20,
            select: { ...ROW, status: true },
        }),
    ]);
    return {
        items: user ? rows.map((r) => ({ ...view(r, user), status: r.status as CommentStatus })) : [],
        canWrite: mayWrite(user),
        name: shareNickname(user),
    };
}

export type AddError = 'age' | 'rate' | 'personal' | 'words';

/** Store one comment, waiting for review. */
export async function addComment(userId: string, input: CommentInput): Promise<{ ok: true } | { ok: false; error: AddError }> {
    let { body } = input;
    if (body !== null) {
        // Age first: someone who may not write learns nothing about the filter.
        if (!mayWrite(await prisma.user.findUnique({ where: { id: userId }, select: WRITER }))) return { ok: false, error: 'age' };
        const checked = screenText(body);
        if (!checked.ok) return { ok: false, error: checked.why };
        body = checked.text;
    }
    try {
        await prisma.newsComment.create({ data: { newsSlug: input.slug, userId, preset: input.preset, topic: input.topic, body, lang: input.lang }, select: { id: true } });
        return { ok: true };
    } catch (error) {
        const hit = /news_comment\.(age|rate)/.exec(error instanceof Error ? error.message : '');
        if (!hit) throw error;
        return { ok: false, error: hit[1] as 'age' | 'rate' };
    }
}

/** The writer takes it back: the words are erased at once. The article's slug, or null when it is not theirs. */
export async function withdrawComment(userId: string, id: string): Promise<string | null> {
    const mine = { id: BigInt(id), userId, status: { not: 'WITHDRAWN' } };
    const row = await prisma.newsComment.findFirst({ where: mine, select: { newsSlug: true } });
    if (!row) return null;
    await prisma.newsComment.updateMany({ where: mine, data: { status: 'WITHDRAWN' } });
    return row.newsSlug;
}

/** Report a public comment of someone else. A second report by the same account changes nothing. */
export async function reportComment(userId: string, id: string, reason: ReportReason): Promise<{ ok: true; hidden: boolean } | { ok: false; error: 'unknown' | 'rate' }> {
    const commentId = BigInt(id);
    try {
        await prisma.$executeRaw`
            INSERT INTO "NewsCommentReport" ("commentId", "reporterId", "reason") VALUES (${commentId}, ${userId}::uuid, ${reason})
            ON CONFLICT DO NOTHING`;
    } catch (error) {
        const hit = /news_comment_report\.(unknown|rate)/.exec(error instanceof Error ? error.message : '');
        if (!hit) throw error;
        return { ok: false, error: hit[1] as 'unknown' | 'rate' };
    }
    const row = await prisma.newsComment.findUnique({ where: { id: commentId }, select: { status: true } });
    return { ok: true, hidden: row?.status !== 'APPROVED' };
}

/** For admins. The queue: oldest first; the others: newest first. Never the account, email or age. */
export async function adminComments(status: CommentStatus): Promise<{ items: AdminComment[]; pending: number }> {
    const order = status === 'PENDING' ? 'asc' : 'desc';
    const [rows, pending] = await Promise.all([
        prisma.newsComment.findMany({
            where: { status },
            orderBy: [{ createdAt: order }, { id: order }],
            take: 100,
            select: { ...ROW, newsSlug: true, status: true, user: { select: WRITER }, reports: { where: { handledAt: null }, select: { reason: true } } },
        }),
        prisma.newsComment.count({ where: { status: 'PENDING' } }),
    ]);
    return {
        pending,
        items: rows.map((r) => ({
            ...said(r),
            id: r.id.toString(),
            slug: r.newsSlug,
            lang: r.lang,
            status: r.status as CommentStatus,
            createdAt: r.createdAt.toISOString(),
            nickname: shareNickname(r.user),
            nameShown: view(r, r.user).name !== null,
            reply: r.reply,
            reports: r.reports.map((x) => x.reason as ReportReason),
        })),
    };
}

/** Approve, refuse, take down, reply. False when it is gone or was withdrawn. */
export async function reviewComment(adminId: string, id: string, change: AdminChange): Promise<boolean> {
    const row = await prisma.newsComment.findFirst({ where: { id: BigInt(id), status: { not: 'WITHDRAWN' } }, select: { user: { select: WRITER } } });
    if (!row) return false;
    const { count } = await prisma.newsComment.updateMany({
        where: { id: BigInt(id), status: { not: 'WITHDRAWN' } },
        data: {
            ...(change.status ? { status: change.status, reviewedById: adminId, nickname: change.status === 'APPROVED' && change.showName ? shareNickname(row.user) : null } : {}),
            ...(change.reply !== undefined ? { reply: change.reply } : {}),
        },
    });
    return count > 0;
}

/** The nightly job: refused and withdrawn comments are deleted after DROP_AFTER_DAYS. Returns how many. */
export async function purgeDroppedComments(): Promise<number> {
    const before = new Date(Date.now() - DROP_AFTER_DAYS * 86_400_000);
    return (await prisma.newsComment.deleteMany({ where: { status: { in: ['REJECTED', 'WITHDRAWN'] }, createdAt: { lte: before } } })).count;
}
