'use client';

import { playPath } from '@/src/data/own-games';
import Link from '@/src/components/locale-link';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { cardImageUrl, isRemovedGame, gameTitle } from '@/src/data/playcombo';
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
        <section className="mb-8 animate-slide-in-up" aria-labelledby="recent-title">
            <div className="bg-color_sec border border-border_detail rounded-xl p-6 shadow-lg">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                    <h2 id="recent-title" className="text-base font-semibold text-color_text">
                        {t('play.recentTitle')}
                    </h2>
                    <span className="text-sm text-color_text_sec">
                        {t('play.recentCount', { count: games.length })}
                    </span>
                </div>

                {/* A horizontally scrolling rail, like the reference. It does not
                    wrap: twenty narrow tiles stacked into four rows would push
                    the whole catalogue below the fold. */}
                <ul className="-mx-2 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-2">
                    {games.map((game) => (
                        <li key={game.id} className="w-24 shrink-0 snap-start sm:w-28">
                            <Link
                                href={playPath(game.id)}
                                title={gameTitle(game, t)}
                                className="group block rounded-lg border border-border_detail bg-color_main p-1 transition-transform duration-200 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_text motion-reduce:transition-none"
                            >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={cardImageUrl(game.image, 160)}
                                    alt={t('a11y.gameCover', { name: game.title })}
                                    width={160}
                                    height={120}
                                    loading="lazy"
                                    draggable={false}
                                    className="h-auto w-full rounded-md"
                                />
                                <span className="mt-1 block truncate px-1 text-center text-xs font-medium text-color_text">
                                    {gameTitle(game, t)}
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
