import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isRemovedGame } from '@/src/data/playcombo';
import { getAnyPlayComboGame, getPlayComboGame, playComboGames } from '@/src/data/playcombo-games';
import { hiddenSlugs } from '@/src/lib/shelves/hidden';
import { HiddenGame } from './hidden-game';
import PlayGameFrame from './play-game-frame';

interface PageProps {
    params: Promise<{ id: string }>;
}

/**
 * Every game page is known at build time: the catalogue is a static module, so
 * there is no reason to render these per request.
 */
/** Curation (A2) can take a game off the shelf at any time. */
export const revalidate = 600;

export function generateStaticParams() {
    return playComboGames.map((game) => ({ id: game.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const game = getPlayComboGame(id);
    if (!game) return { title: 'Game9K — Instant-play arcade', robots: { index: false } };
    return {
        title: `${game.title} — Game9K`,
        description: game.description.slice(0, 160),
    };
}

export default async function PlayGamePage({ params }: PageProps) {
    const { id } = await params;
    const listed = getPlayComboGame(id);
    const blocked = await hiddenSlugs();
    const game = listed ?? getAnyPlayComboGame(id);
    if (!game) notFound();

    // A2: a game off the shelf (a removed card or gambling game, or hidden by an admin).
    if (!listed || blocked.includes(id)) {
        const others = playComboGames.filter((g) => g.id !== id && !blocked.includes(g.id));
        const at = others.length ? hashIndex(id, others.length) : 0;
        const picks = [0, 1, 2].map((i) => others[(at + i * 7) % others.length]).filter(Boolean);
        return <HiddenGame removed={isRemovedGame(game)} suggestions={picks.map((g) => ({ id: g.id, title: g.title, image: g.image }))} />;
    }

    // A3 slow-load hint: three other games of the same kind, computed here so
    // the client bundle does not carry the whole catalogue.
    const sameKind = playComboGames.filter((g) => g.id !== game.id && g.category === game.category);
    const pool = sameKind.length >= 3 ? sameKind : [...sameKind, ...playComboGames.filter((g) => g.id !== game.id && g.category !== game.category)];
    const start = pool.length ? hashIndex(game.id, pool.length) : 0;
    const suggestions = [0, 1, 2]
        .map((i) => pool[(start + i) % Math.max(pool.length, 1)])
        .filter((g, i, all) => g && all.indexOf(g) === i)
        .map((g) => ({ id: g.id, title: g.title, image: g.image }));

    return <PlayGameFrame game={game} suggestions={suggestions} />;
}

/** Stable pick per game, so every page does not suggest the same three. */
function hashIndex(id: string, size: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h % size;
}
