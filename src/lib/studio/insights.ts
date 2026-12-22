/**
 * Studio insights, server side: market numbers per category and hour (shared by
 * every studio, kept one hour in memory) and the comparison of the studio's own
 * games with their category. SQL: app_private.studio_insights_* (migration
 * 20270115110000_studio_insights). Until that migration is applied the page
 * says "no numbers yet" instead of failing.
 */
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { playableGames } from '@/src/lib/catalog/studio';
import { buildReturns } from './build-return';
import {
    INSIGHTS_DAYS,
    INSIGHTS_K,
    emptyHours,
    insightsWindow,
    toCategories,
    toHours,
    toOwn,
    type CategoryInsight,
    type CategoryRow,
    type HourInsight,
    type HourRow,
    type RankRow,
    type StudioInsights,
} from './insights-math';

const TTL_MS = 60 * 60 * 1000;
let market: { key: string; at: number; categories: CategoryInsight[]; hours: HourInsight } | null = null;

async function gameMap(): Promise<{ slugs: string[]; cats: string[] }> {
    const games = await playableGames();
    // Card games are not taken from studios (G9K rules): no market figures for them either.
    const kept = games.filter((g) => g.category !== 'cards');
    return { slugs: kept.map((g) => g.id), cats: kept.map((g) => String(g.category)) };
}

async function marketNumbers(from: string, to: string, map: { slugs: string[]; cats: string[] }) {
    const key = `${from}:${to}`;
    if (market && market.key === key && Date.now() - market.at < TTL_MS) return market;
    const [cats, hours] = await Promise.all([
        prisma.$queryRaw<CategoryRow[]>`SELECT * FROM app_private.studio_insights_categories(${map.slugs}::text[], ${map.cats}::text[], ${from}::date, ${to}::date, ${INSIGHTS_K}::int)`,
        prisma.$queryRaw<HourRow[]>`SELECT * FROM app_private.studio_insights_hours(${from}::date, ${to}::date, ${INSIGHTS_K}::int)`,
    ]);
    market = { key, at: Date.now(), categories: toCategories(cats), hours: toHours(hours) };
    return market;
}

/** Market numbers, plus the comparison for the active games of the given studios. */
export async function studioInsights(studioIds: string[], now: Date = new Date()): Promise<StudioInsights> {
    const { from, to } = insightsWindow(vnDay(now));
    const base: StudioInsights = { available: false, from, to, k: INSIGHTS_K, days: INSIGHTS_DAYS, categories: [], hours: emptyHours(), device: null, own: [], returns: [] };
    try {
        const map = await gameMap();
        const [m, ownGames, returns] = await Promise.all([
            marketNumbers(from, to, map),
            studioIds.length
                ? prisma.catalogGame.findMany({ where: { studioId: { in: studioIds }, active: true }, select: { slug: true, title: true } })
                : Promise.resolve([]),
            buildReturns(studioIds, vnDay(now)),
        ]);
        const known = new Set(map.slugs);
        const own = ownGames.filter((g) => known.has(g.slug));
        const rank = own.length
            ? await prisma.$queryRaw<RankRow[]>`SELECT * FROM app_private.studio_insights_rank(${own.map((g) => g.slug)}::text[], ${map.slugs}::text[], ${map.cats}::text[], ${from}::date, ${to}::date, ${INSIGHTS_K}::int)`
            : [];
        return { ...base, available: true, categories: m.categories, hours: m.hours, own: toOwn(rank, new Map(own.map((g) => [g.slug, g.title]))), returns };
    } catch (error) {
        // Most likely the migration is not applied yet.
        console.warn('[studio/insights] unavailable', error instanceof Error ? error.message : error);
        return base;
    }
}
