import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { ACTIVE_STATUSES, roundSchema } from '@/src/lib/launchpad/rules';
import { hiddenSlugs } from '@/src/lib/shelves/hidden';
import { privateRounds } from '@/src/lib/launchpad/server';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** GET /api/launchpad/rounds — the signed-in adult's studio games and their version plans. */
export async function GET() {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const mine = { status: 'ACTIVE', members: { some: { userId: user.id } } };
    const hidden = await hiddenSlugs();
    const [games, rounds] = await Promise.all([
        prisma.catalogGame.findMany({ where: { active: true, slug: { notIn: hidden }, studio: mine }, orderBy: { title: 'asc' }, select: { slug: true, title: true, studio: { select: { name: true } } } }),
        privateRounds({ studio: mine }),
    ]);
    const busy = new Set(rounds.filter((r) => ACTIVE_STATUSES.includes(r.status)).map((r) => r.gameSlug));
    return NextResponse.json(
        { games: games.map((g) => ({ slug: g.slug, title: g.title, studioName: g.studio?.name ?? '', busy: busy.has(g.slug) })), rounds },
        { headers: { 'Cache-Control': 'no-store' } }
    );
}

/** POST /api/launchpad/rounds — send the plan of the next version for review. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const parsed = roundSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input', fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });
    const { milestones, ...plan } = parsed.data;

    const game = await prisma.catalogGame.findUnique({ where: { slug: plan.gameSlug }, select: { studioId: true, active: true } });
    // Off the shelf (team, copyright claim, dead link): no new plan while it is (doc 53 N8).
    if (!game?.active || !game.studioId || (await hiddenSlugs()).includes(plan.gameSlug) || !(await studioRole(user.id, game.studioId))) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    try {
        const round = await prisma.versionRound.create({
            data: {
                ...plan,
                studioId: game.studioId,
                createdById: user.id,
                milestones: { create: milestones.map((m, i) => ({ ...m, dueOn: new Date(m.dueOn), position: i + 1 })) },
            },
            select: { id: true },
        });
        return NextResponse.json({ ok: true, id: round.id }, { status: 201 });
    } catch (e) {
        // The partial unique index: this game already has a version on the way.
        if ((e as { code?: string }).code === 'P2002') return NextResponse.json({ error: 'busy' }, { status: 409 });
        throw e;
    }
}
