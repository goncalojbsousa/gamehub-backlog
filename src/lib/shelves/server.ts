import { unstable_cache } from 'next/cache';
import { CURATION_TAG } from './tags';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import { studioGames } from '@/src/lib/catalog/studio';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { assembleShelves, catalogueShelves, withGames, type HomeShelves } from './home';

export const SHELVES_TTL_S = 600;

async function readSignals() {
    const since = new Date(`${vnDay()}T00:00:00.000Z`);
    since.setUTCDate(since.getUTCDate() - 6);
    const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
    const [rows, qRows, roundRows] = await Promise.all([
        prisma.gameCuration.findMany({
            select: { gameSlug: true, shelf: true, ageRating: true, primarySkill: true, secondarySkill: true, hasResultSdk: true, updatedAt: true },
        }),
        latest
            ? prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn }, select: { gameSlug: true, q: true } })
            : Promise.resolve([]),
        prisma.playerGameDay.groupBy({ by: ['gameSlug'], where: { day: { gte: since } }, _sum: { rounds: true } }),
    ]);
    return {
        rows,
        q: new Map(qRows.filter((r) => r.q !== null).map((r) => [r.gameSlug, Number(r.q)])),
        rounds: new Map(roundRows.map((r) => [r.gameSlug, Number(r._sum.rounds ?? 0)])),
        // Measured round lengths arrive with the nightly job (A5); until then the category decides.
        medianRoundMs: new Map<string, number>(),
    };
}

async function build(ageLimit: string): Promise<HomeShelves> {
    try {
        const [s, studio] = await Promise.all([readSignals(), studioGames()]);
        if (s.rows.length === 0) return catalogueShelves(ageLimit);
        const now = new Date();
        return withGames({ generatedAt: now.toISOString(), source: 'db', shelves: assembleShelves(s.rows, s, now, ageLimit, studio) }, studio);
    } catch (error) {
        console.error('home shelves: database read failed, using the catalogue', error);
        return catalogueShelves(ageLimit);
    }
}

/** Home shelves for an age limit, cached for 10 minutes across requests. */
// The key outlives deployments in the data cache: bump it when the shelf logic changes.
export const homeShelves = unstable_cache(build, ['home-shelves-v4'], { revalidate: SHELVES_TTL_S, tags: [CURATION_TAG, CATALOG_TAG] });

/** A5 · Signals for the category doors (Q, P, rounds this week, hidden), cached 10 minutes. */
export const categorySignals = unstable_cache(
    async (): Promise<import('./category').CategorySignals> => {
        try {
            const since = new Date(`${vnDay()}T00:00:00.000Z`);
            since.setUTCDate(since.getUTCDate() - 6);
            const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
            const [cur, qRows, roundRows] = await Promise.all([
                prisma.gameCuration.findMany({ select: { gameSlug: true, shelf: true, panelScore: true } }),
                latest
                    ? prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn, sampleSessions: { gte: 200 } }, select: { gameSlug: true, q: true } })
                    : Promise.resolve([]),
                prisma.playerGameDay.groupBy({ by: ['gameSlug'], where: { day: { gte: since } }, _sum: { rounds: true } }),
            ]);
            return {
                q: Object.fromEntries(qRows.map((r) => [r.gameSlug, r.q])),
                panel: Object.fromEntries(cur.filter((r) => r.panelScore !== null).map((r) => [r.gameSlug, r.panelScore as number])),
                rounds: Object.fromEntries(roundRows.map((r) => [r.gameSlug, Number(r._sum.rounds ?? 0)])),
                hidden: cur.filter((r) => r.shelf === 'HIDDEN' || r.shelf === 'REMOVED').map((r) => r.gameSlug),
            };
        } catch (error) {
            console.error('category signals: database read failed', error);
            return { q: {}, panel: {}, rounds: {}, hidden: [] };
        }
    },
    ['category-signals-v1'],
    { revalidate: SHELVES_TTL_S, tags: [CURATION_TAG] }
);

/**
 * F4 · Load-speed part T of Q per game (share of frame loads within 5 s), from
 * the latest snapshot, cached 10 minutes. Games without a snapshot are absent.
 */
export const loadSpeed = unstable_cache(
    async (): Promise<Record<string, number>> => {
        try {
            const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
            if (!latest) return {};
            const rows = await prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn }, select: { gameSlug: true, t: true } });
            return Object.fromEntries(rows.map((r) => [r.gameSlug, r.t]));
        } catch (error) {
            console.error('load speed: database read failed', error);
            return {};
        }
    },
    ['load-speed-v1'],
    { revalidate: SHELVES_TTL_S }
);
