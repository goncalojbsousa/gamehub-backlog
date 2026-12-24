import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { getAnyPlayComboGame, isSelectedGame } from '@/src/data/playcombo-games';
import { isOwnGame } from '@/src/data/own-games';
import { parseMadeBy } from '@/src/lib/made-by/rules';
import { studioGames } from '@/src/lib/catalog/studio';
import { isStudioSlug, trialAdvice } from '@/src/lib/catalog/shared';
import { CURATION_PAGE, SHELVES, matchesQuery, sortQueue, type CurationRow } from '@/src/lib/admin/curation';

/**
 * GET /api/admin/curation?shelf=TRIAL&q=…&page=1 — E5 "Duyệt game" queue
 * (admins only): curation rows with the latest Q snapshot, most-played first.
 */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;

    const params = new URL(request.url).searchParams;
    const shelfParam = params.get('shelf') ?? 'TRIAL';
    const shelf = (SHELVES as readonly string[]).includes(shelfParam) ? shelfParam : null;
    const query = (params.get('q') ?? '').slice(0, 80);
    const page = Math.max(1, Number(params.get('page')) || 1);

    try {
        const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
        const [cur, snaps, counts] = await Promise.all([
            prisma.gameCuration.findMany({ where: shelf ? { shelf } : undefined }),
            latest
                ? prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn }, select: { gameSlug: true, q: true, t: true, sampleSessions: true } })
                : Promise.resolve([]),
            prisma.gameCuration.groupBy({ by: ['shelf'], _count: { _all: true } }),
        ]);
        const snap = new Map(snaps.map((s) => [s.gameSlug, s]));
        const studio = new Map((await studioGames()).map((g) => [g.id, g]));
        const now = new Date();
        const rows: CurationRow[] = cur.map((c) => {
            const sg = studio.get(c.gameSlug);
            const game = sg ?? getAnyPlayComboGame(c.gameSlug);
            const s = snap.get(c.gameSlug);
            return {
                slug: c.gameSlug,
                title: game?.title ?? c.gameSlug,
                category: game?.category ?? '',
                shelf: c.shelf,
                ageRating: c.ageRating,
                primarySkill: c.primarySkill,
                secondarySkill: c.secondarySkill,
                panelScore: c.panelScore,
                hiddenReason: c.hiddenReason,
                q: s?.q ?? null,
                t: s?.t ?? null,
                sessions: s?.sampleSessions ?? 0,
                updatedAt: c.updatedAt.toISOString(),
                maker: isStudioSlug(c.gameSlug) ? 'studio' : isOwnGame(c.gameSlug) ? 'own' : null,
                madeBy: parseMadeBy(c.madeBy),
                madeByConfirmed: c.madeByConfirmedAt !== null,
                outside: !sg && !isSelectedGame(c.gameSlug),
                studioTrialEndsAt: sg?.trialEndsAt ?? null,
                advice: sg && c.shelf === 'TRIAL' ? trialAdvice(s?.q ?? null, new Date(sg.trialEndsAt), now) : null,
            };
        });
        const matched = sortQueue(rows.filter((r) => matchesQuery(r, query)));
        return NextResponse.json(
            {
                rows: matched.slice((page - 1) * CURATION_PAGE, page * CURATION_PAGE),
                total: matched.length,
                page,
                pageSize: CURATION_PAGE,
                counts: Object.fromEntries(counts.map((c) => [c.shelf, c._count._all])),
                computedOn: latest?.computedOn.toISOString().slice(0, 10) ?? null,
            },
            { headers: { 'Cache-Control': 'private, no-store' } },
        );
    } catch (error) {
        console.error('curation queue failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
