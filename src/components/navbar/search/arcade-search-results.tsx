'use client'

import { GameCover } from '@/src/components/play/game-cover';
import { playHref } from '@/src/components/play/play-extras';
import Link from "@/src/components/locale-link";
import { cardImageUrl, categoryLabel } from "@/src/data/playcombo";
import { useLanguage } from "@/src/context/languageContext";
import { gameTitle } from '@/src/data/playcombo';
import type { PlayComboGame } from "@/src/data/playcombo";
import { minorCardAttr } from '@/src/lib/catalog/minor-blocked';

interface ArcadeSearchResultsProps {
    games: PlayComboGame[];
}

/**
 * Games to play in the navbar dropdown, painted as soon as /api/arcade answers.
 */
export const ArcadeSearchResults: React.FC<ArcadeSearchResultsProps> = ({ games }) => {
    const { t } = useLanguage();
    if (games.length === 0) return null;

    return (
        <ul className="flex flex-col p-2">
            {games.map((game) => (
                <li key={game.id}>
                    <Link
                        {...minorCardAttr(game.url)}
                        href={playHref(game.id, game.title)}
                        className="flex items-start gap-3 rounded-lg p-3 transition duration-200 hover:bg-color_hover"
                    >
                        <GameCover
                            src={cardImageUrl(game.image, 160)}
                            title={gameTitle(game, t)}
                            width={160}
                            height={120}
                            loading="lazy"
                            className="h-14 w-16 flex-shrink-0 rounded-lg object-cover"
                            draggable={false}
                        />
                        <span className="flex min-w-0 flex-col">
                            <span className="truncate text-sm font-medium leading-tight text-color_text">
                                {gameTitle(game, t)}
                            </span>
                            <span className="mt-1 text-xs text-color_text_sec">
                                {categoryLabel(game.category, t)}
                            </span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
};
