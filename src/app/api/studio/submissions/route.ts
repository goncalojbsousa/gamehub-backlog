import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkGame } from '@/src/lib/studio/fetch-game';
import { blockers } from '@/src/lib/studio/scan';
import { MAX_WAITING, submissionSchema } from '@/src/lib/studio/rules';
import { invalidInput, isOwnDomainUrl, ownHosts, requireStudioUser, signature, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/studio/submissions — E1: a studio member sends a game for QA. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;

    const parsed = submissionSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalidInput(parsed.error.issues);
    const { studioId, declaration, ...game } = parsed.data;

    if (!(await studioRole(user.id, studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const waiting = await prisma.gameSubmission.count({ where: { studioId, status: { in: ['SUBMITTED', 'IN_QA'] } } });
    if (waiting >= MAX_WAITING) return NextResponse.json({ error: 'waiting' }, { status: 429 });

    // A game that does not open, refuses frames or brings adult ads never reaches a reviewer.
    // P0: also the host this request came to (a custom domain the list does not know yet).
    if (isOwnDomainUrl(game.playUrl, request)) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const report = await checkGame(game.playUrl, game.title, ownHosts(request));
    // N20: a page elsewhere that redirects to Game9K is refused like a Game9K address.
    if (report.ownDomain) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const failed = blockers(report);
    if (failed.length) return NextResponse.json({ error: 'check', failed }, { status: 422 });

    const created = await prisma.gameSubmission.create({
        data: { ...game, usesSdk: game.usesSdk || report.rounds === 'g9k', studioId, submittedById: user.id, declarations: { create: signature(declaration, { studioId, userId: user.id, title: game.title, playUrl: game.playUrl }) } },
        select: { id: true },
    });
    return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}
