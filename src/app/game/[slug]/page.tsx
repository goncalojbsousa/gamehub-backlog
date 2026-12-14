'use server';

import { fetchGameDetails } from "@/src/services/igdbServices/getGameDetails";
import { Metadata } from 'next';
import { cache } from 'react';
import { GamePage } from "./game";
import { getUserId } from "@/src/lib/auth/getUserIdServerAction";
import GameNotFound from "@/src/components/game-not-found";
import { localeFromCookie } from "@/src/lib/localeFromCookie";
import { translations } from "@/src/constants/translations";
import { prisma } from "@/src/lib/prisma";
import { targetWhere } from "@/src/lib/gameTarget";

// USE CACHE TO REQUEST IGDB ONLY 1 TIME
const getGameData = cache(async (slug: string) => {
    const gameData = await fetchGameDetails(slug);
    return gameData[0];
});

async function getGameStatus(gameId: number) {
    try {
        const userId = await getUserId();

        // If user is not authenticated, skip the query entirely
        if (!userId) {
            return null;
        }

        // Direct one-row read: the old path made a self-HTTP call to
        // /api/game/getGameStatus - a full round trip (and a second lambda)
        // for a single status column. Same predicate the route used.
        return await prisma.userGameStatus.findFirst({
            where: { userId, ...targetWhere({ source: 'IGDB', gameId }) },
            select: { status: true },
        });
    } catch (error) {
        console.error('Error fetching game status:', error);
    }
    return null;
}

// CHANGE TITLE IN THE BROWSER TAB
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const game = await getGameData(slug);
    // The tab title is server-rendered, so it follows the cookie rather than
    // the in-page switcher. The game name itself stays exactly as IGDB gives it.
    const t = translations[await localeFromCookie()];
    return {
        title: `${game?.name || t["game.unknownName"]} | Game9K`,
        description: t["meta.description"],
    };
}

export default async function GamePageServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const game = await getGameData(slug);

    if (!game) {
        return <GameNotFound/>;
    }

    const userGameStatus = game.id ? await getGameStatus(game.id) : null;
    return <GamePage game={game} userGameStatus={userGameStatus} />;
}