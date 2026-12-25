import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { FEEDBACK_STATUSES, parseAdminChange, type FeedbackStatus } from '@/src/lib/feedback/rules';
import { SITE_UPDATES_TAG } from '@/src/lib/feedback/server';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { playHref } from '@/src/components/play/play-extras';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * GET /api/admin/feedback?status=NEW&game=slug — the latest 100 Góp ý, newest first, with counts by status.
 * `game` keeps those sent from that game's page, in any language (`/play/…`, `/en/play/…`).
 */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const query = new URL(request.url).searchParams;
    const raw = query.get('status');
    const status = FEEDBACK_STATUSES.includes(raw as FeedbackStatus) ? (raw as FeedbackStatus) : undefined;
    try {
        const slug = query.get('game');
        const game = slug ? await findAnyGame(slug) : null;
        const ofGame = slug ? { OR: [...new Set([`/play/${game?.id ?? slug}`, ...(game ? [playHref(game.id, game.title)] : [])])].map((end) => ({ page: { endsWith: end } })) } : {};
        const [rows, counts] = await Promise.all([
            prisma.feedback.findMany({
                where: { ...ofGame, ...(status ? { status } : {}) },
                orderBy: { createdAt: 'desc' },
                take: 100,
                select: {
                    id: true, kind: true, message: true, page: true, lang: true, device: true, status: true, createdAt: true, userId: true,
                    reply: true, repliedAt: true, updateId: true, seenAt: true,
                },
            }),
            prisma.feedback.groupBy({ by: ['status'], where: ofGame, _count: { _all: true } }),
        ]);
        return NextResponse.json(
            {
                // Never the sender's id, name or email: only whether they can read a reply.
                items: rows.map(({ userId, id, updateId, repliedAt, seenAt, ...r }) => ({
                    ...r,
                    id: id.toString(),
                    signedIn: userId !== null,
                    updateId: updateId?.toString() ?? null,
                    replySeen: Boolean(repliedAt && seenAt && seenAt >= repliedAt),
                })),
                counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
            },
            { headers: { 'Cache-Control': 'private, no-store' } }
        );
    } catch (error) {
        console.error('feedback list failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * PATCH /api/admin/feedback { id, status?, reply?, updateId? } — change the status, write or
 * clear the team's reply, link the Góp ý to a post of the Bảng tin. The sender's text never changes;
 * the database stamps when the reply was written and when the sender has news.
 */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = parseAdminChange(await request.json().catch(() => null));
    if (!parsed) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    const { id, change } = parsed;
    try {
        await prisma.feedback.update({
            where: { id: BigInt(id) },
            data: {
                ...(change.status ? { status: change.status } : {}),
                ...(change.reply !== undefined ? { reply: change.reply } : {}),
                ...(change.updateId !== undefined ? { updateId: change.updateId === null ? null : BigInt(change.updateId) } : {}),
            },
        });
        if (change.updateId !== undefined) revalidateTag(SITE_UPDATES_TAG);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('feedback update failed', error);
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
}
