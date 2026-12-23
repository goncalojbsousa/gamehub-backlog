'use server';

import { fetchGameDetails } from "@/src/services/igdbServices/getGameDetails";
import { Metadata } from 'next';
import { cache } from 'react';
import { GamePage } from "./game";
import { getUserId } from "@/src/lib/auth/getUserIdServerAction";
import GameNotFound from "@/src/components/game-not-found";
import { langParam } from "@/src/lib/seo/meta";
import { translations } from "@/src/constants/translations";
import { prisma } from "@/src/lib/prisma";
import { playNowGames } from "@/src/lib/shelves/server";
import { targetWhere } from "@/src/lib/gameTarget";
import { getPlayComboGame } from "@/src/data/playcombo-games";
import { playPath } from "@/src/data/own-games";
import { NewsStrip } from "@/src/components/news/news-strip";
import { EducationGames } from "@/src/components/play/education-games";
import { educationGames } from "@/src/lib/shelves/education";
import { talkMode } from "@/src/lib/chip/talk";

// USE CACHE TO REQUEST IGDB ONLY 1 TIME
/** `undefined`: IGDB has no such game. `null`: IGDB could not be asked. */
const getGameData = cache(async (slug: string): Promise<Game | undefined | null> => {
    try {
        return (await fetchGameDetails(slug))[0];
    } catch (error) {
        console.error('[game] Unable to load the game:', error instanceof Error ? error.message : error);
        return null;
    }
});

async function getGameStatus(gameId: number) {
    try {
        const userId = await getUserId();

        // If user is not authenticated, skip the query entirely
        if (!userId) {
            return null;
        }

        // Direct one-row read: the old path made a self-HTTP call to
        // /api/game/status - a full round trip (and a second lambda)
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
export async function generateMetadata({ params }: { params: Promise<{ slug: string; lang?: string }> }): Promise<Metadata> {
    const p = await params;
    const { slug } = p;
    const game = await getGameData(slug);
    // The tab title is server-rendered, so it follows the cookie rather than
    // the in-page switcher. The game name itself stays exactly as IGDB gives it.
    const t = translations[langParam(p)];
    return {
        title: game === null ? "Game9K" : `${game?.name || t["game.unknownName"]} | Game9K`,
        description: t["meta.description"],
        // A page without its game must not be what a search engine remembers.
        ...(game ? {} : { robots: { index: false } }),
    };
}

export default async function GamePageServer({ params }: { params: Promise<{ slug: string; lang?: string }> }) {
    const p = await params;
    const { slug } = p;
    const locale = langParam(p);
    const game = await getGameData(slug);

    if (!game) {
        return <GameNotFound suggestions={await playNowGames()} later={game === null} />;
    }

    const userGameStatus = game.id ? await getGameStatus(game.id) : null;
    // An IGDB page whose slug is also a catalogue game: offer to play it here.
    const playable = getPlayComboGame(slug);
    // Hỏi Chip (doc 39): the mode is the server's CHIP_TALK; who may type is decided by /api/chip/talk.
    return (
        <GamePage
            game={game}
            userGameStatus={userGameStatus}
            playHref={playable ? playPath(playable.id) : null}
            playId={playable?.id ?? null}
            chipTalk={talkMode(process.env.CHIP_TALK)}
            education={<EducationGames games={await educationGames()} current={playable?.id ?? null} locale={locale} />}
            news={<NewsStrip gameId={playable?.id ?? null} locale={locale} />}
        />
    );
}