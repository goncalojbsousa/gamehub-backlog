/**
 * Kiểm link game hằng đêm — server side. docs/nghiep-vu/33-kiem-link-game.md.
 *
 * Every function here works before migration 20270115090000_game_link_health is
 * applied: a missing table or function means "no link data", never an error page.
 */
import { prisma } from '@/src/lib/prisma';
import { playComboGames } from '@/src/data/playcombo-games';
import { studioGames } from '@/src/lib/catalog/studio';
import { vnDay } from '@/src/lib/player/ids';
import { isMissingSchema } from './down';
import { checkLink, pickBatch, probeUrl, runChecks, type Candidate, type HealthRow, type LinkCheck } from './check';

/** Every game a player can be sent to from a shelf: the selection and live studio games. Own games (/g/…) are skipped later. */
async function candidates(): Promise<Candidate[]> {
    const studio = await studioGames();
    const seen = new Set<string>();
    return [...studio, ...playComboGames].filter((g) => !seen.has(g.id) && seen.add(g.id)).map((g) => ({ id: g.id, url: g.url }));
}

/** Featured games and the 200 most played this week. Best effort: none is fine. */
async function prioritySlugs(): Promise<Set<string>> {
    const since = new Date(`${vnDay()}T00:00:00.000Z`);
    since.setUTCDate(since.getUTCDate() - 6);
    const [featured, played] = await Promise.all([
        prisma.gameCuration.findMany({ where: { shelf: 'FEATURED' }, select: { gameSlug: true } }).catch(() => []),
        prisma.playerGameDay
            .groupBy({ by: ['gameSlug'], where: { day: { gte: since } }, _sum: { rounds: true }, orderBy: { _sum: { rounds: 'desc' } }, take: 200 })
            .catch(() => []),
    ]);
    return new Set([...featured.map((r) => r.gameSlug), ...played.map((r) => r.gameSlug)]);
}

export interface LinkRunSummary {
    skipped?: 'not_migrated';
    checked: number;
    ok?: number;
    unclear?: number;
    dead?: number;
    demoted?: number;
    restored?: number;
    held?: number;
    note?: string | null;
    ms: number;
}

/**
 * Tonight's link check, inside /api/cron/nightly. `deadline` is an epoch ms the
 * work must end by (the function's time limit minus a margin).
 */
export async function runNightlyLinkCheck(deadline: number, fetchImpl: typeof fetch = fetch): Promise<LinkRunSummary> {
    const started = Date.now();
    let health: HealthRow[];
    try {
        health = await prisma.gameLinkHealth.findMany({ select: { gameSlug: true, lastCheckedAt: true, consecutiveFailures: true, demotedAt: true } });
    } catch (error) {
        if (isMissingSchema(error)) return { skipped: 'not_migrated', checked: 0, ms: Date.now() - started };
        throw error;
    }
    const [listed, priority] = await Promise.all([candidates(), prioritySlugs()]);
    // Own games (/g/…) are served by us: they neither get checked nor count towards the 2% cap.
    const all = listed.filter((c) => probeUrl(c.url) !== null);
    const batch = pickBatch(all, new Map(health.map((h) => [h.gameSlug, h])), priority, new Date());
    const results: LinkCheck[] = await runChecks(batch, deadline, (c) => checkLink(c.id, c.url, fetchImpl));
    if (results.length === 0) return { checked: 0, ms: Date.now() - started };

    const rows = await prisma.$queryRaw<{ result: string }[]>`
        SELECT app_private.game_link_record(${JSON.stringify(results)}::jsonb, ${all.length}::integer)::text AS result`;
    const summary = JSON.parse(rows[0].result) as Omit<LinkRunSummary, 'ms'>;
    return { ...summary, ms: Date.now() - started };
}

export interface DemotedGame {
    slug: string;
    url: string;
    reason: string | null;
    demotedAt: string;
    lastCheckedAt: string | null;
    lastStatus: number | null;
    lastError: string | null;
    lastOkAt: string | null;
    failures: number;
}

export interface LinkRun {
    ranAt: string;
    catalogue: number;
    checked: number;
    ok: number;
    unclear: number;
    dead: number;
    demoted: number;
    restored: number;
    held: number;
    note: string | null;
}

/** For /admin: games off the shelves for a dead link, suspects, and the last runs. null = migration not applied. */
export async function linkHealthReport(): Promise<{ demoted: DemotedGame[]; suspects: number; runs: LinkRun[]; tracked: number } | null> {
    try {
        const [demoted, suspects, runs, tracked] = await Promise.all([
            prisma.gameLinkHealth.findMany({ where: { demotedAt: { not: null } }, orderBy: { demotedAt: 'desc' }, take: 300 }),
            prisma.gameLinkHealth.count({ where: { demotedAt: null, consecutiveFailures: { gt: 0 } } }),
            prisma.gameLinkCheckRun.findMany({ orderBy: { ranAt: 'desc' }, take: 7 }),
            prisma.gameLinkHealth.count(),
        ]);
        return {
            demoted: demoted.map((r) => ({
                slug: r.gameSlug,
                url: r.url,
                reason: r.demotedReason,
                demotedAt: r.demotedAt!.toISOString(),
                lastCheckedAt: r.lastCheckedAt?.toISOString() ?? null,
                lastStatus: r.lastStatus,
                lastError: r.lastError,
                lastOkAt: r.lastOkAt?.toISOString() ?? null,
                failures: r.consecutiveFailures,
            })),
            suspects,
            runs: runs.map(({ id: _id, ranAt, ...r }) => ({ ...r, ranAt: ranAt.toISOString() })),
            tracked,
        };
    } catch (error) {
        if (isMissingSchema(error)) return null;
        throw error;
    }
}

/** Admin puts a game back by hand. False when it was not off the shelf (or the migration is missing). */
export async function restoreLink(slug: string, adminId: string): Promise<boolean> {
    try {
        const rows = await prisma.$queryRaw<{ ok: boolean }[]>`SELECT app_private.game_link_restore(${slug}, ${adminId}::uuid) AS ok`;
        return rows[0]?.ok === true;
    } catch (error) {
        if (isMissingSchema(error)) return false;
        throw error;
    }
}
