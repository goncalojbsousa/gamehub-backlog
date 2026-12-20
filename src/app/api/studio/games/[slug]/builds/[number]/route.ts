import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { studioBuildActionSchema, studioBuildTransition, type BuildStatus } from '@/src/lib/studio/builds';
import { buildGame } from '@/src/lib/studio/builds-server';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * PATCH /api/studio/games/{slug}/builds/{number} {action} — G1: the studio says the
 * build in trial plays fine in the Game9K frame ("ok"), or takes back a build not yet live ("cancel").
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ slug: string; number: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { slug, number: raw } = await params;
    const number = Number(raw);
    if (!Number.isInteger(number) || number < 1 || number > 9999) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const parsed = studioBuildActionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const game = await buildGame(slug);
    const role = game && (await studioRole(user.id, game.studioId));
    if (!game || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const build = await prisma.gameBuild.findUnique({ where: { submissionId_number: { submissionId: game.submissionId, number } }, select: { id: true, status: true } });
    if (!build) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const next = studioBuildTransition(build.status as BuildStatus, parsed.data.action);
    if (!next.ok) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    const now = new Date();
    // Guarded on the status read above, so a review landing in between wins.
    const done = await prisma.gameBuild.updateMany({
        where: { id: build.id, status: build.status },
        data: next.to ? { status: next.to, endedAt: now, updatedAt: now } : { studioOkAt: now, updatedAt: now },
    });
    if (done.count !== 1) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    return NextResponse.json({ ok: true });
}
