import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { ownGames } from '@/src/data/own-games';

/**
 * GET /api/admin/own-games/review — Admin › Game tự làm (admins only): the saved
 * five-gate review of every own game, and each game's shelf row (GameCuration).
 * Answers 503 `not_migrated` until migration 20270306090000 is on the database.
 */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;

    const slugs = ownGames.map((g) => g.id);
    try {
        const [rows, cur] = await Promise.all([
            prisma.ownGameReview.findMany({ where: { gameSlug: { in: slugs } } }),
            prisma.gameCuration.findMany({ where: { gameSlug: { in: slugs } }, select: { gameSlug: true, shelf: true } }),
        ]);
        return NextResponse.json({
            reviews: rows.map((r) => ({
                gameSlug: r.gameSlug,
                gScore: r.gScore,
                launchedOn: r.launchedOn ? r.launchedOn.toISOString().slice(0, 10) : null,
                percentile: r.percentile,
                fixedOnce: r.fixedOnce,
                checks: r.checks,
                updatedAt: r.updatedAt.toISOString(),
            })),
            shelves: Object.fromEntries(cur.map((c) => [c.gameSlug, c.shelf])),
        });
    } catch (e) {
        // P2021: table missing (migration not applied yet). The screen says so instead of failing.
        if (typeof e === 'object' && e !== null && 'code' in e && (e as { code?: unknown }).code === 'P2021') {
            return NextResponse.json({ error: 'not_migrated' }, { status: 503 });
        }
        throw e;
    }
}
