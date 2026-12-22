import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { checkGame } from '@/src/lib/studio/fetch-game';
import { blockers } from '@/src/lib/studio/scan';
import { MAX_WAITING, submissionSchema } from '@/src/lib/studio/rules';
import { invalidInput, isOwnDomainUrl, ownHosts, requireStudioUser, signature, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findJam } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, jamError, jamIdOf, studioJamState } from '@/src/lib/jams/server';

/**
 * POST /api/studio/submissions — E1: a studio member sends a game for QA.
 * Doc 70: `jam: "lunar-new-year-2027"` also enters the game in the jam, in the same transaction
 * (refused after the deadline, when the jam is full or the studio has entered already).
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;

    const raw = (await request.json().catch(() => null)) as Record<string, unknown> | null;
    const { jam: jamSlug, ...body } = raw ?? {};
    const parsed = submissionSchema.safeParse(body);
    if (!parsed.success) return invalidInput(parsed.error.issues);
    const { studioId, declaration, ...game } = parsed.data;
    const jam = typeof jamSlug === 'string' && jamSlug ? findJam(jamSlug) : null;
    if (jamSlug !== undefined && jamSlug !== null && jamSlug !== '' && !jam) return NextResponse.json({ error: 'Invalid input', fields: ['jam'] }, { status: 400 });

    if (!(await studioRole(user.id, studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    // Doc 70 · checked before the game is fetched, so a closed or full jam answers at once.
    let jamId: string | null = null;
    if (jam) {
        const state = await studioJamState(jam.slug, studioId);
        if (!state) return NextResponse.json({ error: 'jam_not_found' }, { status: 404 });
        if (state.entry) return NextResponse.json({ error: 'jam_already' }, { status: 409 });
        if (state.refusal) return NextResponse.json({ error: `jam_${state.refusal}` }, { status: 409 });
        jamId = await jamIdOf(jam.slug);
    }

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

    const data = { ...game, usesSdk: game.usesSdk || report.rounds === 'g9k', studioId, submittedById: user.id, declarations: { create: signature(declaration, { studioId, userId: user.id, title: game.title, playUrl: game.playUrl }) } };
    try {
        const created = await prisma.$transaction(async (tx) => {
            const sub = await tx.gameSubmission.create({ data, select: { id: true } });
            // The database refuses past the deadline, past the limit, or a second game of the studio.
            if (jamId) await tx.jamEntry.create({ data: { jamId, submissionId: sub.id, studioId, kind: 'NEW' }, select: { id: true } });
            return sub;
        });
        return NextResponse.json({ ok: true, id: created.id, ...(jamId ? { jam: jam?.slug } : {}) }, { status: 201 });
    } catch (error) {
        const code = jamId ? jamError(error) : null;
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
