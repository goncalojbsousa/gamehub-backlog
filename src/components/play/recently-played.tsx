'use client';

import { GameTile } from '@/src/components/play/game-tile';
import { TILE_COLUMNS } from '@/src/components/home/tile-grid';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { isRemovedGame } from '@/src/data/playcombo';
import { readRecentlyPlayed } from '@/src/lib/recentlyPlayed';
import { fetchArcadeGames } from '@/src/lib/arcadeClient';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * "Recently played on this site" - the arcade's local shelf, above the catalogue.
 *
 * Mirrors the reference catalogue's block ("Chơi gần đây trên trang này"),
 * including its one important behaviour: **the whole section renders nothing at
 * all until the visitor has played something.** No heading, no empty rail, no
 * placeholder tiles - a first-time visitor sees the catalogue, not an apology.
 *
 * The list is read in an effect rather than during render because it comes from
 * localStorage, which does not exist on the server. Reading it during render
 * would hydrate the server markup (empty) against the client's (populated) and
 * trip a hydration mismatch; this way the first paint is empty on both sides and
 * the shelf appears immediately after mount.
 */
export default function RecentlyPlayed() {
    const { t } = useLanguage();
    const [games, setGames] = useState<PlayComboGame[]>([]);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        const ids = readRecentlyPlayed();
        if (ids.length === 0) return;
        let live = true;
        // An id the catalogue no longer knows (a removed game) is dropped.
        fetchArcadeGames(ids).then((byId) => {
            if (!live) return;
            setGames(ids.map((id) => byId.get(id)).filter((g): g is PlayComboGame => Boolean(g) && !isRemovedGame(g!)));
            setReady(true);
        });
        return () => {
            live = false;
        };
        // Deliberately once per mount: the shelf is written when a game page is
        // opened, so a later visit sees it, not this one mid-scroll.
    }, []);

    if (!ready || games.length === 0) return null;

    return (
        <section className="mb-5 animate-slide-in-up sm:mb-8" aria-labelledby="recent-title">
            <div className="mb-2 flex items-baseline gap-2">
                <h2 id="recent-title" className="min-w-0 truncate text-lg font-bold text-color_text sm:text-xl">
                    {t('play.recentTitle')}
                </h2>
                <span className="hidden shrink-0 text-sm text-color_text_sec sm:inline">{t('play.recentCount', { count: games.length })}</span>
            </div>

            {/* A horizontally scrolling rail, like the reference. It does not
                wrap: twenty tiles stacked into four rows would push the whole
                catalogue below the fold. */}
            <ul className={`grid snap-x grid-flow-col gap-2 overflow-x-auto scrollbar-hide ${TILE_COLUMNS.rail}`}>
                {games.map((game) => (
                    <li key={game.id} className="min-w-0 snap-start">
                        <GameTile game={game} />
                    </li>
                ))}
            </ul>
        </section>
    );
}
