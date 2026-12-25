import { prisma } from '@/src/lib/prisma';
import { gameLookup } from '@/src/lib/catalog/studio';
import { playerIds } from './time';
import type { Writer } from './server';
import { mergePlayed, type PlayedRow } from './played-merge';

export interface PlayedGame {
    slug: string;
    title: string;
    image: string;
    rounds: number;
    lastPlayedAt: string;
}

/** Newest first. A game taken off the site is left out: there is nothing to open. */
export async function playedGames(writer: Writer): Promise<PlayedGame[]> {
    return gamesOfPlayers(await playerIds(writer));
}

/** The same list for an account, for an admin only (the route checks). */
export async function playedGamesOfUser(userId: string): Promise<PlayedGame[]> {
    const players = await prisma.player.findMany({ where: { userId }, select: { id: true } });
    return gamesOfPlayers(players.map((p) => p.id));
}

async function gamesOfPlayers(ids: string[]): Promise<PlayedGame[]> {
    const rows: PlayedRow[] = await prisma.playerGameStat.findMany({
        where: { playerId: { in: ids } },
        select: { gameSlug: true, rounds: true, lastPlayedAt: true },
    });
    const lookup = await gameLookup();
    return mergePlayed(rows).flatMap((r) => {
        const game = lookup.get(r.gameSlug);
        return game ? [{ slug: r.gameSlug, title: game.title, image: game.image, rounds: r.rounds, lastPlayedAt: r.lastPlayedAt.toISOString() }] : [];
    });
}
