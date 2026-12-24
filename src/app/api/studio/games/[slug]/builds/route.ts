import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkGame } from '@/src/lib/studio/fetch-game';
import { blockers } from '@/src/lib/studio/scan';
import { MAX_WAITING } from '@/src/lib/studio/rules';
import { OPEN_BUILD, buildSchema, canSendBuild, nextBuildNumber } from '@/src/lib/studio/builds';
import { buildGame, gameBuilds } from '@/src/lib/studio/builds-server';
import { invalidInput, isOwnDomainUrl, ownHosts, requireStudioUser, studioRole, waitingForQa } from '@/src/lib/studio/server';
import { aiUseOf } from '@/src/lib/made-by/rules';
import { readDeclaration } from '@/src/lib/studio/declaration';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** GET /api/studio/games/{slug}/builds — G1: the builds of one approved game, for members of its studio. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { slug } = await params;
    const game = await buildGame(slug);
    const role = game && (await studioRole(user.id, game.studioId));
    // Another studio's game, or no game: the same 404, so slugs of other studios are not confirmed.
    if (!game || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(await gameBuilds(slug, game, role), { headers: { 'Cache-Control': 'no-store' } });
}

/**
 * POST /api/studio/games/{slug}/builds — G1: a member sends a new build of a live game.
 * The live build stays on the shelf until this one passes QA and the trial.
 */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { slug } = await params;

    const parsed = buildSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalidInput(parsed.error.issues);

    const game = await buildGame(slug);
    const role = game && (await studioRole(user.id, game.studioId));
    if (!game || !role) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const existing = await prisma.gameBuild.findMany({ where: { submissionId: game.submissionId }, select: { number: true, status: true } });
    const openBuild = existing.some((b) => (OPEN_BUILD as readonly string[]).includes(b.status));
    if (!canSendBuild({ role, studioActive: game.studioActive, gameStatus: game.status, openBuild })) {
        return NextResponse.json({ error: openBuild ? 'build_open' : 'locked' }, { status: 409 });
    }
    // A build joins the same QA queue as new games, so it counts against the same cap.
    if ((await waitingForQa(game.studioId)) >= MAX_WAITING) return NextResponse.json({ error: 'waiting' }, { status: 429 });

    const { gates: _gates, sameRights: _same, ...build } = parsed.data;
    // Checked exactly as a new game: never on Game9K's own host, and it must open, allow frames and carry no adult ads.
    if (isOwnDomainUrl(build.playUrl, request)) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const report = await checkGame(build.playUrl, game.title, ownHosts(request));
    // N20: a page elsewhere that redirects to Game9K is refused like a Game9K address.
    if (report.ownDomain) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    const failed = blockers(report);
    if (failed.length) return NextResponse.json({ error: 'check', failed }, { status: 422 });

    const declaration = await prisma.submissionDeclaration.findFirst({ where: { submissionId: game.submissionId }, orderBy: { createdAt: 'desc' } });
    if (!declaration) return NextResponse.json({ error: 'declaration_required' }, { status: 409 });

    const ai = aiUseOf(build.madeBy);
    const created = await prisma
        .$transaction(async (tx) => {
            const row = await tx.gameBuild.create({
                data: {
                    submissionId: game.submissionId,
                    number: nextBuildNumber(existing.map((b) => b.number)),
                    version: build.version,
                    changeNote: build.changeNote,
                    playUrl: build.playUrl,
                    imageUrl: build.imageUrl,
                    orientation: build.orientation,
                    usesSdk: build.usesSdk || report.rounds === 'g9k',
                    madeBy: build.madeBy,
                    submittedById: user.id,
                },
                select: { id: true, number: true },
            });
            // The studio confirmed its rights declaration still holds: signed again, for this build's link,
            // with this build's own answer about AI (doc 115).
            await tx.submissionDeclaration.create({
                data: {
                    submissionId: game.submissionId,
                    studioId: game.studioId,
                    userId: user.id,
                    gameTitle: game.title,
                    playUrl: build.playUrl,
                    termsVersion: declaration.termsVersion,
                    signerName: declaration.signerName,
                    declaration: { ...readDeclaration(declaration.declaration), ai, aiNote: ai === 'NONE' ? '' : build.aiNote },
                },
            });
            // The feedback thread of the game shows the new build and what changed.
            await tx.submissionMessage.create({
                data: { submissionId: game.submissionId, authorId: user.id, side: 'STUDIO', kind: 'RESUBMIT', body: `#${row.number} · ${build.version}\n${build.changeNote}`.slice(0, 2000) },
            });
            return row;
        })
        // Another member sent a build at the same moment (one open build per game, unique index).
        .catch(() => null);
    if (!created) return NextResponse.json({ error: 'build_open' }, { status: 409 });
    return NextResponse.json({ ok: true, id: created.id, number: created.number }, { status: 201 });
}
