import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { KNOWLEDGE_CHECKED_TAG } from '@/src/lib/expert/knowledge-rules';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { mergeQaGates, parseQaGates, type QaGates } from '@/src/lib/studio/rules';
import { cleanRuleCodes, gatesOfRules } from '@/src/lib/studio/game-rules';
import { adminBuildSchema, adminBuildTransition, buildNeedsRules, previousBuild, type BuildStatus } from '@/src/lib/studio/builds';
import { pointGameAt } from '@/src/lib/studio/builds-server';
import { clientIp } from '@/src/lib/studio/server';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * PATCH /api/admin/studio/builds/{id} {action, note, gates, rules} — G1: the team moves a
 * build of a live game: take into QA, send back, reject, start the trial (4 gates pass),
 * put it on the shelf in place of the live build (studio has played it), or roll back.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { id } = await params;

    const parsed = adminBuildSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const { action, note, gates: gatePatch } = parsed.data;
    // Only known rule numbers; a cited rule marks its gate as failed (as for a first submission).
    const rules = buildNeedsRules(action) ? cleanRuleCodes(parsed.data.rules ?? []) : [];

    const build = await prisma.gameBuild
        .findUnique({
            where: { id },
            include: {
                submission: {
                    select: { id: true, title: true, status: true, gameSlug: true, studio: { select: { status: true } }, builds: { select: { id: true, number: true, status: true, playUrl: true, imageUrl: true, orientation: true, usesSdk: true, madeBy: true } } },
                },
            },
        })
        .catch(() => null);
    if (!build) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const from = build.status as BuildStatus;
    const ruleFails = Object.fromEntries(gatesOfRules(rules).map((g) => [g, 'fail'])) as QaGates;
    const gates = mergeQaGates(parseQaGates(build.qaGates), { ...gatePatch, ...ruleFails });
    const siblings = build.submission.builds.map((b) => ({ ...b, status: b.status as BuildStatus }));
    const previous = previousBuild(siblings, build.number);
    const next = adminBuildTransition(from, action, { note, gates, rules, studioOk: build.studioOkAt !== null, hasPrevious: previous !== null });
    if (!next.ok) return NextResponse.json({ error: next.error }, { status: next.error === 'bad_state' ? 409 : 400 });

    // A withdrawn game or a paused studio gets no new build on the shelf (nobody answers players there).
    if ((action === 'test' || action === 'live') && build.submission.status !== 'APPROVED') return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    if ((action === 'test' || action === 'live') && build.submission.studio.status !== 'ACTIVE') return NextResponse.json({ error: 'studio_suspended' }, { status: 409 });

    const now = new Date();
    const verdict = action === 'take' || action === 'live' ? {} : { reviewedAt: now, reviewerNote: note?.trim() || null };
    const data = {
        status: next.to,
        qaGates: gates,
        reviewedById: admin.id,
        updatedAt: now,
        ...verdict,
        ...(buildNeedsRules(action) ? { ruleCodes: rules } : {}),
        ...(action === 'changes' || action === 'reject' || action === 'rollback' ? { endedAt: now } : {}),
        ...(action === 'live' ? { liveAt: now } : {}),
    };

    const ok = await prisma.$transaction(async (tx) => {
        if (action === 'live') {
            // The build before leaves the shelf first: one live build per game (unique index).
            await tx.gameBuild.updateMany({ where: { submissionId: build.submissionId, status: 'LIVE' }, data: { status: 'RETIRED', endedAt: now, updatedAt: now } });
        }
        const moved = await tx.gameBuild.updateMany({ where: { id, status: from }, data });
        if (moved.count !== 1) throw new Error('bad_state');
        if (action === 'live') {
            await pointGameAt(tx, { submissionId: build.submissionId, build, now, adminId: admin.id });
        }
        if (action === 'rollback' && previous) {
            const back = await tx.gameBuild.updateMany({ where: { id: previous.id, status: 'RETIRED' }, data: { status: 'LIVE', liveAt: now, endedAt: null, updatedAt: now } });
            if (back.count !== 1) throw new Error('bad_state');
            await pointGameAt(tx, { submissionId: build.submissionId, build: previous, now, adminId: admin.id });
        }
        // The feedback thread says what happened, with rule numbers when the build was sent back.
        const body = note?.trim();
        if (buildNeedsRules(action) && body) {
            await tx.submissionMessage.create({ data: { submissionId: build.submissionId, authorId: admin.id, side: 'TEAM', kind: 'VERDICT', body: `#${build.number} · ${build.version}\n${body}`.slice(0, 2000), ruleCodes: rules } });
        } else if (action === 'rollback' && body) {
            await tx.submissionMessage.create({ data: { submissionId: build.submissionId, authorId: admin.id, side: 'TEAM', kind: 'NOTE', body: `#${build.number} · ${build.version} → #${previous!.number}\n${body}`.slice(0, 2000) } });
        }
        return true;
    }).catch(() => false);
    if (!ok) return NextResponse.json({ error: 'bad_state' }, { status: 409 });
    if (action === 'live' || action === 'rollback') {
        revalidateTag(CATALOG_TAG);
        revalidateTag(CURATION_TAG);
        // The knowledge label belongs to one build (doc 76).
        revalidateTag(KNOWLEDGE_CHECKED_TAG);
    }

    await logAdminAction({
        action: 'STUDIO_BUILD_REVIEW',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: id,
        targetType: 'GAME_BUILD',
        details: JSON.stringify({ title: build.submission.title, slug: build.submission.gameSlug, number: build.number, version: build.version, from, to: next.to, note: note?.trim() || null, gates, rules, back: action === 'rollback' ? previous?.number : undefined }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, status: next.to });
}
