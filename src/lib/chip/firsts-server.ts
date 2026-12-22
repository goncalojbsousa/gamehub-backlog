/** Sổ tay hành trình: the player's play history with each game's category and skill (no new table). */
import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import { firstsOf, type FirstLine } from './firsts';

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
