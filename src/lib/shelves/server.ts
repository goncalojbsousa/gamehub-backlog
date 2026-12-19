import { cachedRead } from '@/src/lib/cachedRead';
import { CURATION_TAG } from './tags';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import { studioGames } from '@/src/lib/catalog/studio';
import { prisma } from '@/src/lib/prisma';
import { linkDownSlugs } from '@/src/lib/link-health/down';
import type { PlayComboGame } from '@/src/data/playcombo';
import { PROMOTED_AGE } from '@/src/data/age-ratings';
import { vnDay } from '@/src/lib/player/ids';
import { assembleShelves, catalogueLists, catalogueShelves, toLists, withGames, type HomeShelves, type ShelfLists } from './home';

export const SHELVES_TTL_S = 600;

async function readSignals() {
    const since = new Date(`${vnDay()}T00:00:00.000Z`);
    since.setUTCDate(since.getUTCDate() - 6);
    const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
    const [curated, qRows, roundRows, down] = await Promise.all([
        prisma.gameCuration.findMany({
            select: { gameSlug: true, shelf: true, ageRating: true, primarySkill: true, secondarySkill: true, hasResultSdk: true, updatedAt: true },
        }),
        latest
            ? prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn }, select: { gameSlug: true, q: true } })
            : Promise.resolve([]),
        prisma.playerGameDay.groupBy({ by: ['gameSlug'], where: { day: { gte: since } }, _sum: { rounds: true } }),
        linkDownSlugs(),
    ]);
    return {
        rows: withLinkDown(curated, down),
        q: new Map(qRows.filter((r) => r.q !== null).map((r) => [r.gameSlug, Number(r.q)])),
        rounds: new Map(roundRows.map((r) => [r.gameSlug, Number(r._sum.rounds ?? 0)])),
        // Measured round lengths arrive with the nightly job (A5); until then the category decides.
        medianRoundMs: new Map<string, number>(),
    };
}

/**
 * Doc 33: a game the nightly link check took down counts as HIDDEN on every
 * shelf. A game without a curation row gets one, or the bundled catalogue
 * would add it back as SHELF.
 */
function withLinkDown<R extends { gameSlug: string; shelf: string; ageRating: string; primarySkill: string | null; secondarySkill: string | null; hasResultSdk: boolean; updatedAt: Date }>(rows: R[], down: string[]): R[] {
    if (down.length === 0) return rows;
    const off = new Set(down);
    const known = new Set(rows.map((r) => r.gameSlug));
    const extra = down
        .filter((slug) => !known.has(slug))
        .map((slug) => ({ gameSlug: slug, shelf: 'HIDDEN', ageRating: 'ALL', primarySkill: null, secondarySkill: null, hasResultSdk: false, updatedAt: new Date(0) }) as R);
    return [...rows.map((r) => (off.has(r.gameSlug) ? { ...r, shelf: 'HIDDEN' } : r)), ...extra];
}

async function build(ageLimit: string): Promise<HomeShelves> {
    const [s, studio] = await Promise.all([readSignals(), studioGames()]);
    if (s.rows.length === 0) return catalogueShelves(ageLimit);
    const now = new Date();
    return withGames({ generatedAt: now.toISOString(), source: 'db', shelves: assembleShelves(s.rows, s, now, ageLimit, studio) }, studio);
}

/** Home shelves for an age limit, cached for 10 minutes across requests. */
// The key outlives deployments in the data cache: bump it when the shelf logic or the removed games change.
export const homeShelves = cachedRead('homeShelves', build, catalogueShelves, ['home-shelves-v8'], { revalidate: SHELVES_TTL_S, tags: [CURATION_TAG, CATALOG_TAG] });

async function buildLists(ageLimit: string): Promise<ShelfLists> {
    const [s, studio] = await Promise.all([readSignals(), studioGames()]);
    if (s.rows.length === 0) return catalogueLists(ageLimit);
    return toLists(assembleShelves(s.rows, s, new Date(), ageLimit, studio, true));
}

/** Every game of each home shelf (slugs only), for `/games?shelf=…`. Same cache life as the rails. */
export const shelfLists = cachedRead('shelfLists', buildLists, (ageLimit: string) => catalogueLists(ageLimit), ['shelf-lists-v4'], { revalidate: SHELVES_TTL_S, tags: [CURATION_TAG, CATALOG_TAG] });

/** A5 · Signals for the category doors (Q, P, rounds this week, hidden), cached 10 minutes. */
export const categorySignals = cachedRead(
    'categorySignals',
    async (): Promise<import('./category').CategorySignals> => {
        const since = new Date(`${vnDay()}T00:00:00.000Z`);
        since.setUTCDate(since.getUTCDate() - 6);
        const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
        const [cur, qRows, roundRows, down] = await Promise.all([
            prisma.gameCuration.findMany({ select: { gameSlug: true, shelf: true, panelScore: true } }),
            latest
                ? prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn, sampleSessions: { gte: 200 } }, select: { gameSlug: true, q: true } })
                : Promise.resolve([]),
            prisma.playerGameDay.groupBy({ by: ['gameSlug'], where: { day: { gte: since } }, _sum: { rounds: true } }),
            linkDownSlugs(),
        ]);
        return {
            q: Object.fromEntries(qRows.map((r) => [r.gameSlug, r.q])),
            panel: Object.fromEntries(cur.filter((r) => r.panelScore !== null).map((r) => [r.gameSlug, r.panelScore as number])),
            rounds: Object.fromEntries(roundRows.map((r) => [r.gameSlug, Number(r._sum.rounds ?? 0)])),
            hidden: [...new Set([...cur.filter((r) => r.shelf === 'HIDDEN' || r.shelf === 'REMOVED').map((r) => r.gameSlug), ...down])],
        };
    },
    () => ({ q: {}, panel: {}, rounds: {}, hidden: [] }),
    ['category-signals-v1'],
    { revalidate: SHELVES_TTL_S, tags: [CURATION_TAG] }
);

/**
 * F4 · Load-speed part T of Q per game (share of frame loads within 5 s), from
 * the latest snapshot, cached 10 minutes. Games without a snapshot are absent.
 */
export const loadSpeed = cachedRead(
    'loadSpeed',
    async (): Promise<Record<string, number>> => {
        const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
        if (!latest) return {};
        const rows = await prisma.gameQualitySnapshot.findMany({ where: { computedOn: latest.computedOn }, select: { gameSlug: true, t: true } });
        return Object.fromEntries(rows.map((r) => [r.gameSlug, r.t]));
    },
    () => ({}),
    ['load-speed-v1'],
    { revalidate: SHELVES_TTL_S }
);

/** A handful of quick games for places whose own content is missing (search without hits, IGDB down). */
export async function playNowGames(count = 12): Promise<PlayComboGame[]> {
    const { shelves, games } = await homeShelves(PROMOTED_AGE);
    const byId = new Map(games.map((g) => [g.id, g]));
    const quick = shelves.find((s) => s.id === 'quick') ?? shelves[0];
    return (quick?.games ?? [])
        .map((g) => byId.get(g.slug))
        .filter((g): g is PlayComboGame => Boolean(g))
        .slice(0, count);
}
