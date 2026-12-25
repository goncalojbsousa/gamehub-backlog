'use client';

/**
 * Kệ "Có bản mới cho bạn" (docs/nghiep-vu/71-ke-co-ban-moi.md): games this
 * player really played that have a new version since. Loaded after the page
 * (dynamic import from HomeShelves), right under "Chơi tiếp". Nothing at all
 * while loading, on an error or when the list is empty: no empty shelf, no red
 * dot, no count, no popup (skill game9k-player-delight). A tap opens the game.
 * Phones swipe the row; laptops, with no swipe, get all eight in one line.
 */

import { GameTile } from '@/src/components/play/game-tile';
import { useEffect, useState } from 'react';
import { useLanguage } from '@/src/context/languageContext';
import { useOptionalPlayer } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import { daysAgo, type UpdatedCard } from '@/src/lib/shelves/updated-for-you-rules';

export function UpdatedForYou({ className = '' }: { className?: string }) {
    const { t, locale } = useLanguage();
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const [games, setGames] = useState<UpdatedCard[]>([]);

    useEffect(() => {
        if (!identity || identity.ephemeral) return;
        // A guest the server does not know yet has played nothing there.
        if (identity.kind === 'guest' && !identity.registered) return;
        let cancelled = false;
        fetch('/api/player/updated', { headers: authHeaders(identity), credentials: 'same-origin' })
            .then((r) => (r.ok ? r.json() : { games: [] }))
            .then((d: { games?: UpdatedCard[] }) => {
                if (!cancelled && Array.isArray(d.games)) setGames(d.games);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [identity]);

    if (!games.length) return null;

    const when = (iso: string) => {
        const n = daysAgo(iso);
        return n === 0 ? t('home.updated.today') : n === 1 ? t('home.updated.yesterday') : t('home.updated.daysAgo', { n: String(n) });
    };
    const open = (game: UpdatedCard, position: number) =>
        void player?.record({ kind: 'track', name: 'shelf_click', props: { shelf: 'updated', gameSlug: game.id, position } });

    return (
        <section aria-labelledby="rail-updated" data-testid="updated-for-you" className={className}>
            <h2 id="rail-updated" className="mb-2 flex min-h-11 items-center text-lg font-bold text-color_text sm:mb-3 sm:min-h-0 sm:text-xl">
                {t('home.shelf.updated')}
            </h2>
            <ol className="flex snap-x gap-2 overflow-x-auto scrollbar-hide max-sm:-mx-4 max-sm:scroll-px-4 max-sm:px-4 lg:grid lg:grid-cols-8 lg:overflow-visible lg:pb-0">
                {games.map((game, i) => {
                    const note = locale !== 'vi' && game.noteEn ? game.noteEn : game.note;
                    return (
                        <li key={game.id} className="w-[9.5rem] shrink-0 snap-start sm:w-52 lg:w-auto lg:min-w-0">
                            <GameTile game={game} onOpen={() => open(game, i)} />
                            {/* Not the name: what is new, the reason this shelf is here. */}
                            <p className="mt-1.5 flex items-center gap-2 text-xs text-color_text_sec">
                                <span className="rounded-full border border-border_detail px-2 py-0.5 font-semibold text-color_accent">{t('home.updated.badge')}</span>
                                <time dateTime={game.liveAt}>{when(game.liveAt)}</time>
                            </p>
                            <p title={note} className="mt-1 line-clamp-2 text-xs leading-snug text-color_text_sec">
                                {note}
                            </p>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}
