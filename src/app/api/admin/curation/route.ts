import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { getAnyPlayComboGame } from '@/src/data/playcombo-games';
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
        const rows: CurationRow[] = cur.map((c) => {
            const game = getAnyPlayComboGame(c.gameSlug);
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
