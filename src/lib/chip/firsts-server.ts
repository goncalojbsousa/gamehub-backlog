/** Sổ tay hành trình: the player's play history with each game's category and skill (no new table). */
import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import { firstsOf, type FirstLine } from './firsts';
import { newsPages, type NewsPageData } from './news';

export async function playerFirsts(playerId: string): Promise<FirstLine[]> {
    // "Chơi xong một lượt": only games with a finished round.
    const rows = await prisma.playerGameStat.findMany({
        where: { playerId, rounds: { gt: 0 } },
        select: { gameSlug: true, firstPlayedAt: true },
        orderBy: { firstPlayedAt: 'asc' },
        take: 1000,
    });
    if (!rows.length) return [];
    const [games, curated] = await Promise.all([
        gameLookup(),
        prisma.gameCuration.findMany({ where: { gameSlug: { in: rows.map((r) => r.gameSlug) } }, select: { gameSlug: true, primarySkill: true } }),
    ]);
    const skills = new Map(curated.map((c) => [c.gameSlug, c.primarySkill]));
    return firstsOf(
        rows.flatMap((r) => {
            // A game taken off the site is left out, name and all.
            const g = games.get(r.gameSlug);
            return g ? [{ gameSlug: r.gameSlug, title: g.title, at: r.firstPlayedAt.toISOString(), category: g.category, skill: skills.get(r.gameSlug) ?? null }] : [];
        })
    );
}

/** Bản tin Hành trình: the finished stages of the player's own ship with what happened in each (no new table). */
export async function playerNews(playerId: string, firsts: readonly FirstLine[]): Promise<NewsPageData[]> {
    const stages = await prisma.journeyStage.findMany({ where: { playerId, completedAt: { not: null } }, select: { stage: true, completedAt: true }, orderBy: { stage: 'asc' } });
    if (!stages.length) return [];
    const [games, bests] = await Promise.all([
        gameLookup(),
        prisma.xpLedgerEntry.findMany({ where: { playerId, eventType: 'PERSONAL_BEST' }, select: { createdAt: true, playComboId: true }, orderBy: { createdAt: 'asc' }, take: 2000 }),
    ]);
    return newsPages(
        stages.map((s) => ({ stage: s.stage, completedAt: s.completedAt!.toISOString() })),
        firsts,
        bests.map((b) => ({ at: b.createdAt.toISOString(), gameSlug: b.playComboId, title: b.playComboId ? (games.get(b.playComboId)?.title ?? null) : null }))
    );
}
