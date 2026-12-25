import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkGame } from '@/src/lib/studio/fetch-game';
import { blockers } from '@/src/lib/studio/scan';
import { MAX_WAITING, RESUBMIT_NO_NOTE, canResubmit, failedGates, parseQaGates, resubmitSchema, type SubmissionStatus } from '@/src/lib/studio/rules';
import { parseMadeBy } from '@/src/lib/made-by/rules';
import { readDeclaration } from '@/src/lib/studio/declaration';
import { invalidInput, isOwnDomainUrl, ownHosts, requireStudioUser, signature, studioRole, waitingForQa } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { seesPrivate } from '@/src/lib/studio/members';

/** GET /api/studio/submissions/{id} — the fields of one submission, to fill the resubmit form. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const row = await prisma.gameSubmission.findUnique({ where: { id }, include: { declarations: { orderBy: { createdAt: 'desc' }, take: 1 } } }).catch(() => null);
    const role = row ? await studioRole(user.id, row.studioId) : null;
    if (!row || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const status = row.status as SubmissionStatus;
    // The rights declaration (legal name, country, signer): owners, and whoever signed it.
    const signed = row.declarations[0];
    const mayRead = signed && (seesPrivate(role) || signed.userId === user.id);
    return NextResponse.json({
        id: row.id,
        studioId: row.studioId,
        title: row.title,
        playUrl: row.playUrl,
        imageUrl: row.imageUrl ?? '',
        category: row.category,
        description: row.description,
        ageRating: row.ageRating,
        primarySkill: row.primarySkill,
        orientation: row.orientation,
        stage: row.stage,
        usesSdk: row.usesSdk,
        madeBy: parseMadeBy(row.madeBy),
        status,
        reviewerNote: status === 'CHANGES' || status === 'REJECTED' ? row.reviewerNote : null,
        failedGates: status === 'CHANGES' || status === 'REJECTED' ? failedGates(parseQaGates(row.qaGates)) : [],
        ruleCodes: status === 'CHANGES' || status === 'REJECTED' ? row.ruleCodes : [],
        canResubmit: canResubmit(status, row.rejectedCount),
        declaration: mayRead ? readDeclaration(signed.declaration) : null,
    });
}

/** PUT /api/studio/submissions/{id} — send again after CHANGES (any time) or REJECTED (once). */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;

    const parsed = resubmitSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalidInput(parsed.error.issues);

    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { studioId: true, status: true, rejectedCount: true } }).catch(() => null);
    if (!row || !(await studioRole(user.id, row.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (!canResubmit(row.status as SubmissionStatus, row.rejectedCount)) return NextResponse.json({ error: 'locked' }, { status: 409 });
    // A resubmission joins the same queue as a new game, so it counts against the same cap.
    const waiting = await waitingForQa(row.studioId);
    if (waiting >= MAX_WAITING) return NextResponse.json({ error: 'waiting' }, { status: 429 });

    const { declaration, changeNote, ...game } = parsed.data;
    // P0: also the host this request came to (a custom domain the list does not know yet).
    if (isOwnDomainUrl(game.playUrl, request)) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const report = await checkGame(game.playUrl, game.title, ownHosts(request));
    // N20: a page elsewhere that redirects to Game9K is refused like a Game9K address.
    if (report.ownDomain) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const failed = blockers(report);
    if (failed.length) return NextResponse.json({ error: 'check', failed }, { status: 422 });

    // Guard on the status read above, so a review landing in between wins.
    const ok = await prisma.$transaction(async (tx) => {
        const done = await tx.gameSubmission.updateMany({
        where: { id, status: row.status },
        data: {
            ...game,
            usesSdk: game.usesSdk || report.rounds === 'g9k',
            status: 'SUBMITTED',
            // E3: a new version is checked again from scratch.
            qaGates: {},
            ruleCodes: [],
            submittedById: user.id,
            resubmitCount: { increment: 1 },
            submittedAt: new Date(),
            updatedAt: new Date(),
        },
        });
        if (done.count !== 1) return false;
        await tx.submissionDeclaration.create({ data: { ...signature(declaration, { studioId: row.studioId, userId: user.id, title: game.title, playUrl: game.playUrl }), submissionId: id } });
        // P0: the new version shows on the feedback thread, with what the studio changed.
        await tx.submissionMessage.create({ data: { submissionId: id, authorId: user.id, side: 'STUDIO', kind: 'RESUBMIT', body: changeNote || RESUBMIT_NO_NOTE } });
        return true;
    });
    if (!ok) return NextResponse.json({ error: 'locked' }, { status: 409 });
    return NextResponse.json({ ok: true });
}
