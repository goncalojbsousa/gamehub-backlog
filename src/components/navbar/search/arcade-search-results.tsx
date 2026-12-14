'use client'

import Link from "next/link";
import { cardImageUrl } from "@/src/data/playcombo";
import type { PlayComboGame } from "@/src/data/playcombo";

interface ArcadeSearchResultsProps {
    games: PlayComboGame[];
}

/**
 * Arcade hits in the navbar dropdown.
 *
 * Deliberately not `GameItem`: an IGDB row shows genres, platforms, release date
 * and a rating score, and an arcade cabinet has none of those. Reusing the IGDB
 * row would have meant rendering empty fields or inventing values, and the two
 * catalogues are supposed to stay visibly distinct anyway.
 *
 * Unlike the IGDB list this is not loading-gated - the catalogue is already in
 * the bundle, so these rows are painted on the first keystroke that matches.
 */
export const ArcadeSearchResults: React.FC<ArcadeSearchResultsProps> = ({ games }) => {
    if (games.length === 0) return null;

    return (
        <ul className="flex flex-col p-2">
            {games.map((game) => (
                <li key={game.id}>
                    <Link
                        href={`/play/${game.id}`}
                        className="flex items-start gap-3 rounded-lg p-3 transition-all duration-200 hover:bg-color_hover"
                    >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={cardImageUrl(game.image, 160)}
                            width={160}
                            height={120}
                            alt=""
                            loading="lazy"
                            className="h-14 w-16 flex-shrink-0 rounded-lg object-cover"
                            draggable={false}
                        />
                        <span className="flex min-w-0 flex-col">
                            <span className="truncate text-sm font-medium leading-tight text-color_text">
                                {game.title}
                            </span>
                            <span className="mt-1 text-xs text-color_text_sec">
                                {game.category}
                            </span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
};
