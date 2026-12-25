'use client';

/** "Đang chơi dở" at the top of the study notebook (docs/nghiep-vu/100 §1): the games this player can go back to, where they left off. No count, no dot, no reminder. */

import { useEffect, useState } from 'react';
import Link from '@/src/components/locale-link';
import { GameCover } from '@/src/components/play/game-cover';
import { useLanguage } from '@/src/context/languageContext';
import type { OwnGameCard } from '@/src/data/own-game-rules';
import { playPath } from '@/src/data/play-path';
import { cardImageUrl, gameTitle } from '@/src/data/playcombo';
import { fetchArcadeGames } from '@/src/lib/arcadeClient';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { unfinishedGames, type SavedGame } from '@/src/lib/saves/device';
import { progressLine } from './brief';
import { useSavesCopy } from './copy';

/** Shown at once; older ones are still there when their game is opened. */
const SHOWN = 6;

type Row = SavedGame & { title: string; image: string };

/** `games`: Game9K's own games, from the server, so the browser does not carry the whole list (doc 114). */
export function UnfinishedGames({ identity, games }: { identity: ActiveIdentity; games: readonly OwnGameCard[] }) {
    const { t, locale } = useLanguage();
    const c = useSavesCopy();
    const [rows, setRows] = useState<Row[]>([]);

    useEffect(() => {
        let live = true;
        (async () => {
            const saves = await unfinishedGames(identity);
            const others = saves.map((s) => s.game).filter((id) => !games.some((g) => g.id === id));
            const looked = others.length ? await fetchArcadeGames(others).catch(() => null) : null;
            // A game taken off the site is left out.
            const found = saves.flatMap((s) => {
                const g = games.find((o) => o.id === s.game) ?? looked?.get(s.game);
                return g ? [{ ...s, title: g.title, image: g.image }] : [];
            });
            if (live) setRows(found.slice(0, SHOWN));
        })().catch(() => undefined);
        return () => {
            live = false;
        };
    }, [identity, games]);

    if (!rows.length) return null;
    return (
        <section aria-labelledby="unfinished" data-testid="unfinished-games" className="mt-6">
            <h2 id="unfinished" className="mb-2 text-lg font-bold text-color_text">{c.unfinished}</h2>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {rows.map((r) => {
                    const title = gameTitle({ id: r.game, title: r.title }, t);
                    return (
                        <li key={r.game} data-game={r.game} className="flex items-center gap-3 rounded-2xl border border-border_detail bg-color_sec p-3">
                            <span className="block h-14 w-[4.6rem] shrink-0 overflow-hidden rounded-lg bg-border_detail">
                                <GameCover title={title} src={cardImageUrl(r.image, 320)} loading="lazy" decoding="async" width={148} height={112} className="h-full w-full object-cover" />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="line-clamp-2 block font-semibold leading-snug text-color_text">{title}</span>
                                <span className="block text-sm text-color_text_sec">{progressLine(r, c, locale)}</span>
                            </span>
                            <Link
                                href={playPath(r.game)}
                                aria-label={c.goOn.replace('{game}', title)}
                                className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-color_accent px-4 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-color_accent dark:text-background"
                            >
                                {c.go}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
