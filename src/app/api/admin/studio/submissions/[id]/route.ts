import { after, NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { mergeQaGates, needsRules, parseQaGates, reviewSchema, reviewTransition, type QaGates, type SubmissionStatus } from '@/src/lib/studio/rules';
import { cleanRuleCodes, gatesOfRules } from '@/src/lib/studio/game-rules';
import { openSourceCredit, readDeclaration } from '@/src/lib/studio/declaration';
import { parseMadeBy } from '@/src/lib/made-by/rules';
import { madeByColumn } from '@/src/lib/made-by/server';
import { clientIp } from '@/src/lib/studio/server';
import { CATALOG_TAG, TRIAL_DAYS, studioSlugFor } from '@/src/lib/catalog/shared';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { dispatchStudioNotices } from '@/src/lib/studio/notify';
import { FIRST_BUILD_NOTE, FIRST_BUILD_VERSION } from '@/src/lib/studio/builds';

/** PATCH /api/admin/studio/submissions/{id} {action, note} — take into QA, ask for changes, reject or approve. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;

    const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { action, note, gates: gatePatch } = parsed.data;
    // P0: only known rule numbers; a cited rule marks its gate as failed.
    const rules = needsRules(action) ? cleanRuleCodes(parsed.data.rules ?? []) : [];

    const row = await prisma.gameSubmission.findUnique({ where: { id }, select: { status: true, title: true, qaGates: true, studio: { select: { status: true } }, declarations: { orderBy: { createdAt: 'desc' }, take: 1, select: { declaration: true } } } }).catch(() => null);
    if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const from = row.status as SubmissionStatus;
    const ruleFails = Object.fromEntries(gatesOfRules(rules).map((g) => [g, 'fail'])) as QaGates;
    const gates = mergeQaGates(parseQaGates(row.qaGates), { ...gatePatch, ...ruleFails });
    const next = reviewTransition(from, action, note, gates, rules);
    if (!next.ok) return NextResponse.json({ error: next.error }, { status: next.error === 'bad_state' ? 409 : 400 });

    // No signed rights declaration (sent before the terms existed): ask the studio to send it again.
    const declaration = row.declarations[0]?.declaration;
    if (action === 'approve' && !declaration) return NextResponse.json({ error: 'declaration_required' }, { status: 400 });
    // A paused studio's game does not go live: nobody there can answer players or claims.
    if (action === 'approve' && row.studio.status !== 'ACTIVE') return NextResponse.json({ error: 'studio_suspended' }, { status: 409 });

    const now = new Date();
    const data = {
        status: next.to,
        qaGates: gates,
        reviewedById: admin.id,
        updatedAt: now,
        ...(action === 'take' ? {} : { reviewedAt: now, reviewerNote: note?.trim() || null, ruleCodes: rules }),
        ...(action === 'reject' ? { rejectedCount: { increment: 1 } } : {}),
    };

    let gameSlug: string | null = null;
    if (action === 'approve') {
        // E2: the game joins the arcade as TRIAL for 14 days, in one transaction.
        gameSlug = studioSlugFor(id);
        const slug = gameSlug;
        const ok = await prisma.$transaction(async (tx) => {
            const moved = await tx.gameSubmission.updateMany({ where: { id, status: from }, data: { ...data, gameSlug: slug } });
            if (moved.count !== 1) return false;
            const sub = await tx.gameSubmission.findUniqueOrThrow({ where: { id } });
            await tx.catalogGame.create({
                data: {
                    slug,
                    submissionId: sub.id,
                    studioId: sub.studioId,
                    title: sub.title,
                    url: sub.playUrl,
                    image: sub.imageUrl ?? '',
                    description: sub.description,
                    category: sub.category,
                    orientation: sub.orientation,
                    ...openSourceCredit(readDeclaration(declaration)),
                    trialStartedAt: now,
                    trialEndsAt: new Date(now.getTime() + TRIAL_DAYS * 86_400_000),
                },
            });
            const madeBy = madeByColumn(parseMadeBy(sub.madeBy));
            const curation = {
                shelf: 'TRIAL',
                ageRating: sub.ageRating,
                primarySkill: sub.primarySkill,
                hasResultSdk: sub.usesSdk,
                // Doc 115: as the studio declared it; an admin confirms it in "Duyệt game".
                madeBy,
                madeByConfirmedAt: null,
                updatedAt: now,
                updatedById: admin.id,
            };
            await tx.gameCuration.upsert({ where: { gameSlug: slug }, create: { gameSlug: slug, ...curation }, update: curation });
            // G1: the approved version is build #1, live; later builds replace it and can roll back to it.
            await tx.gameBuild.create({
                data: {
                    submissionId: sub.id,
                    number: 1,
                    version: FIRST_BUILD_VERSION,
                    changeNote: FIRST_BUILD_NOTE,
                    playUrl: sub.playUrl,
                    imageUrl: sub.imageUrl,
                    orientation: sub.orientation,
                    usesSdk: sub.usesSdk,
                    madeBy,
                    status: 'LIVE',
                    qaGates: gates,
                    submittedById: sub.submittedById,
                    reviewedById: admin.id,
                    studioOkAt: now,
                    reviewedAt: now,
                    liveAt: now,
                },
            });
            return true;
        });
        if (!ok) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
        revalidateTag(CATALOG_TAG);
        revalidateTag(CURATION_TAG);
    } else {
        // P0: a verdict also goes on the feedback thread, with its rule numbers, in the same transaction.
        const ok = await prisma.$transaction(async (tx) => {
            const done = await tx.gameSubmission.updateMany({ where: { id, status: from }, data });
            if (done.count !== 1) return false;
            if (needsRules(action)) {
                await tx.submissionMessage.create({ data: { submissionId: id, authorId: admin.id, side: 'TEAM', kind: 'VERDICT', body: note!.trim(), ruleCodes: rules } });
            }
            return true;
        });
        if (!ok) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    }

    // G2: the database put a notice in each member's inbox; push and email go out after the answer.
    after(() => dispatchStudioNotices());
    await logAdminAction({
        action: 'STUDIO_SUBMISSION_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'GAME_SUBMISSION',
        details: JSON.stringify({ title: row.title, from, to: next.to, note: note?.trim() || null, gates, rules, gameSlug }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: next.to, gameSlug });
}
