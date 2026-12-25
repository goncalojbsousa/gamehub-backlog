import 'server-only';
/**
 * Doc 70 §6, §6a · Who won, worked out once the results are published and never shown before the
 * results day. The rules are `jamAwards` (rules.ts); this reads the locked marks and the valid votes.
 * An award belongs to its game: when an admin hides a winner it leaves the pages, and nobody moves up.
 */
import { cachedRead } from '@/src/lib/cachedRead';
import { prisma } from '@/src/lib/prisma';
import { demoWinners, jamDemoOn, jamNow } from './demo';
import { JAMS, findJam, jamAwards, scoresVisible, vnDayOf, winnersOnHome, type JamAward, type JamRules } from './rules';

export const JAM_RESULTS_TAG = 'jam-results';

export interface JamWinner {
    entryId: string;
    gameSlug: string;
    title: string;
    image: string;
    studioId: string;
    studio: string;
    awards: JamAward[];
}

export interface JamResults {
    /** Vietnam day the results were published. */
    publishedOn: string;
    winners: JamWinner[];
    /** Valid votes by entry; public from the results day. */
    votes: Record<string, number>;
}

/** Uncached (tests read this one). */
export async function readJamResults(slug: string): Promise<JamResults | null> {
    const row = await prisma.gameJam.findUnique({ where: { slug }, select: { id: true, publishedAt: true } });
    if (!row?.publishedAt) return null;
    const [entries, counts] = await Promise.all([
        prisma.jamEntry.findMany({
            where: { jamId: row.id, status: 'ACCEPTED', factCheck: { not: 'FAIL' }, submission: { gameSlug: { not: null } } },
            select: { id: true, ranked: true, finalScore: true, metricsScore: true, judgeScore: true, themeScore: true, submission: { select: { gameSlug: true, title: true, imageUrl: true } }, studio: { select: { id: true, name: true } } },
        }),
        prisma.jamVote.groupBy({ by: ['entryId'], where: { jamId: row.id, voidedAt: null }, _count: { _all: true } }),
    ]);
    const votes = Object.fromEntries(counts.map((c) => [c.entryId, c._count._all]));
    const num = (v: unknown) => (v === null ? null : Number(v));
    const won = jamAwards(entries.map((e) => ({ id: e.id, ranked: e.ranked, finalScore: num(e.finalScore), metricsScore: num(e.metricsScore), judgeScore: num(e.judgeScore), themeScore: num(e.themeScore), votes: votes[e.id] ?? 0 })));
    return {
        publishedOn: vnDayOf(row.publishedAt),
        votes,
        winners: entries.flatMap((e) => {
            const awards = won.get(e.id);
            return awards ? [{ entryId: e.id, gameSlug: e.submission.gameSlug!, title: e.submission.title, image: e.submission.imageUrl ?? '', studioId: e.studio.id, studio: e.studio.name, awards }] : [];
        }),
    };
}

const cachedResults = cachedRead('jamResults', readJamResults, () => null, ['jam-results-v1'], { revalidate: 600, tags: [JAM_RESULTS_TAG] });

/** The results of a jam, or null before its results day or while they are not published. No database before that day. */
export async function jamResults(slug: string, now: Date = jamNow()): Promise<JamResults | null> {
    const jam = findJam(slug);
    if (!jam || !scoresVisible(now, jam, true)) return null;
    return jamDemoOn() ? demoWinners(jam) : cachedResults(slug);
}

export interface JamPrize {
    jam: JamRules;
    winner: JamWinner;
}

async function allPrizes(): Promise<JamPrize[]> {
    const lists = await Promise.all(JAMS.map(async (jam) => ((await jamResults(jam.slug))?.winners ?? []).map((winner) => ({ jam, winner }))));
    return lists.flat();
}

/** The awards of one game, for its page. */
export const prizesOfGame = async (gameSlug: string): Promise<JamPrize[]> => (await allPrizes()).filter((p) => p.winner.gameSlug === gameSlug);

/** The awards of some studios, for their dashboard. */
export async function prizesOfStudios(ids: readonly string[]): Promise<JamPrize[]> {
    return (await allPrizes()).filter((p) => ids.includes(p.winner.studioId));
}

/** §6 · The winners with a card at the top of the home page today (first prize 14 days, the two player prizes 7). */
export async function homeWinners(now: Date = jamNow()): Promise<JamPrize[]> {
    const lists = await Promise.all(
        JAMS.map(async (jam) => {
            const results = await jamResults(jam.slug, now);
            return results ? winnersOnHome(now, jam, results.publishedOn, results.winners).map((winner) => ({ jam, winner })) : [];
        }),
    );
    return lists.flat();
}
