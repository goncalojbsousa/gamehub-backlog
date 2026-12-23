import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { isId, parseSiteUpdate } from '@/src/lib/feedback/rules';
import { gamesOfUpdate } from '@/src/lib/game-voice/db';
import { refreshVoice } from '@/src/lib/game-voice/server';
import { allUpdates, extra, SITE_UPDATES_TAG } from '@/src/lib/feedback/server';

const PRIVATE = { 'Cache-Control': 'private, no-store' };

/** GET /api/admin/updates — every post of the Bảng tin thay đổi, newest first. */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    try {
        return NextResponse.json({ items: await allUpdates() }, { headers: PRIVATE });
    } catch (error) {
        console.error('site updates list failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/**
 * POST /api/admin/updates { kind, title, body, feedbackIds? } — publish a post on
 * /feedback/updates. `feedbackIds` are the Góp ý that led to it: they become "Đã làm"
 * and their senders see "Góp ý của bạn đã được làm".
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const input = parseSiteUpdate(body);
    const raw = body?.feedbackIds ?? [];
    if (!input || !Array.isArray(raw) || raw.length > 50 || !raw.every(isId)) {
        return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    }
    try {
        const id = await prisma.$transaction(async (tx) => {
            const row = await tx.siteUpdate.create({ data: { ...input, authorId: admin.id }, select: { id: true } });
            if (raw.length) {
                await tx.feedback.updateMany({ where: { id: { in: raw.map((x) => BigInt(x)) } }, data: { updateId: row.id, status: 'DONE' } });
            }
            return row.id;
        });
        revalidateTag(SITE_UPDATES_TAG);
        return NextResponse.json({ ok: true, id: id.toString() }, { status: 201 });
    } catch (error) {
        console.error('site update create failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** DELETE /api/admin/updates?id=12 — take a post down; the Góp ý and ideas linked to it stay, unlinked. */
export async function DELETE(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = new URL(request.url).searchParams.get('id');
    if (!isId(id)) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const games = await extra(gamesOfUpdate(id), []);
        await prisma.siteUpdate.delete({ where: { id: BigInt(id) } });
        games.forEach(refreshVoice);
        revalidateTag(SITE_UPDATES_TAG);
        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
}
