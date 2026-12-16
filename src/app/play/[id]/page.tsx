import { minAge } from '@/src/data/age-ratings';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isRemovedGame } from '@/src/data/playcombo';
import { findAnyGame, findGame, gameCredit, playableGames } from '@/src/lib/catalog/studio';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { loadSpeed } from '@/src/lib/shelves/server';
import { pickLighter } from '@/src/lib/shelves/lighter';
import { HiddenGame } from './hidden-game';
import PlayGameFrame from './play-game-frame';

interface PageProps {
    params: Promise<{ id: string }>;
}

/**
 * Rendered per request: the root layout reads the session, so the page cannot
 * be prerendered or ISR-cached (that 500s with DYNAMIC_SERVER_USAGE). The
 * curation lookup behind hiddenSlugs() is cached on the server for 10 minutes.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const game = await findGame(id);
    if (!game) return { title: 'Game9K — Instant-play arcade', robots: { index: false } };
    return {
        title: `${game.title} — Game9K`,
        description: game.description.slice(0, 160),
    };
}

export default async function PlayGamePage({ params }: PageProps) {
    const { id } = await params;
    const [listed, blocked, catalogue, ratings] = await Promise.all([findGame(id), hiddenSlugs(), playableGames(), ageRatings()]);
    const game = listed ?? (await findAnyGame(id));
    if (!game) notFound();

    // A2: a game off the shelf (a removed card or gambling game, or hidden by an admin).
    if (!listed || blocked.includes(id)) {
        const others = catalogue.filter((g) => g.id !== id && !blocked.includes(g.id));
        const at = others.length ? hashIndex(id, others.length) : 0;
        const picks = [0, 1, 2].map((i) => others[(at + i * 7) % others.length]).filter(Boolean);
        return <HiddenGame removed={isRemovedGame(game)} suggestions={picks.map((g) => ({ id: g.id, title: g.title, image: g.image }))} />;
    }

    // A3/F4 slow-load hint: three other games of the same kind, the fastest
    // loading first (T of Q), computed here so the client bundle does not carry
    // the whole catalogue.
    // Never a game for older players than this one.
    const age = minAge(game, ratings[id]);
    const others = catalogue.filter((g) => g.id !== game.id && !blocked.includes(g.id) && minAge(g, ratings[g.id]) <= age);
    const sameKind = others.filter((g) => g.category === game.category);
    const pool = sameKind.length >= 3 ? sameKind : [...sameKind, ...others.filter((g) => g.category !== game.category)];
    const suggestions = pickLighter(pool, await loadSpeed(), hashIndex(game.id, Math.max(pool.length, 1)), 3)
        .map((g) => ({ id: g.id, title: g.title, image: g.image }));

    return <PlayGameFrame game={game} suggestions={suggestions} credit={await gameCredit(id)} age={age} />;
}

/** Stable pick per game, so every page does not suggest the same three. */
function hashIndex(id: string, size: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h % size;
}
