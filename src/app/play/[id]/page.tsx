import { playPath } from '@/src/data/own-games';
import { gameJsonLd } from '@/src/lib/catalog/jsonld';
import { defaultLocale } from '@/src/constants/locales';
import { translations } from '@/src/constants/translations';
import { minAge } from '@/src/data/age-ratings';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cardImageUrl, categoryLabel, isRemovedGame } from '@/src/data/playcombo';
import { findAnyGame, findGame, gameCredit, isStudioSlug, playableGames } from '@/src/lib/catalog/studio';
import { isSelectedGame } from '@/src/data/playcombo-games';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { loadSpeed } from '@/src/lib/shelves/server';
import { pickLighter } from '@/src/lib/shelves/lighter';
import { HiddenGame } from './hidden-game';
import PlayGameFrame from './play-game-frame';
import { preconnect } from 'react-dom';
import { gameOrigin } from '@/src/lib/perf/warm';
import { CATEGORY_SKILLS } from '@/src/lib/shelves/shared';
import { ExpertBadge } from '@/src/components/expert/expert-badge';

/** Games in the "more like this" row under the player. */
const MORE = 8;

interface PageProps {
    params: Promise<{ id: string }>;
}

/**
 * Cached per game for 10 minutes (ISR, built on first visit), like the
 * curation lookup behind hiddenSlugs(). Nothing here depends on the visitor:
 * the session, language and progress are read in the browser. A cached page is
 * served from the edge and can be kept by the browser's back/forward cache,
 * which a no-store page cannot.
 */
export const revalidate = 600;
export function generateStaticParams(): Array<{ id: string }> {
    return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { id } = await params;
    const game = await findGame(id);
    if (!game) return { title: 'Game9K — Instant-play arcade', robots: { index: false } };
    const title = `${game.title} — Game9K`;
    const image = cardImageUrl(game.image, 600);
    return {
        title,
        description: game.description.slice(0, 160),
        alternates: { canonical: playPath(game.id) },
        // An older game still opens from its link, but only the selection is offered to search engines.
        ...(isStudioSlug(game.id) || isSelectedGame(game.id) ? {} : { robots: { index: false } }),
        // A link sent in a chat shows this game, not the site.
        openGraph: {
            title: game.title,
            description: `Chơi ngay trên Game9K, không cần cài đặt. ${game.description}`.slice(0, 200),
            siteName: 'Game9K',
            type: 'website',
            url: playPath(game.id),
            images: [{ url: image || '/url-image.webp', alt: game.title }],
        },
        twitter: { card: 'summary' }, // covers are square or 4:3
    };
}

export default async function PlayGamePage({ params }: PageProps) {
    const { id } = await params;
    const [listed, blocked, catalogue, ratings] = await Promise.all([findGame(id), hiddenSlugs(), playableGames(), ageRatings()]);
    const game = listed ?? (await findAnyGame(id));
    if (!game) notFound();

    // A2: a game off the shelf (a removed card or gambling game, or hidden by an admin).
    // The iframe is the page's main content: start its connection with the HTML.
    const origin = gameOrigin(game.url);
    if (origin) preconnect(origin);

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

    // "More like this": the same shelf first, then games that train the same
    // skill, in the selection's order turned a little per game so neighbours
    // do not all show the same eight.
    const skill = CATEGORY_SKILLS[game.category]?.[0];
    const near = others.filter((g) => g.category !== game.category && CATEGORY_SKILLS[g.category]?.[0] === skill);
    const turn = (list: typeof others) => {
        const at = list.length ? hashIndex(game.id, list.length) : 0;
        return [...list.slice(at), ...list.slice(0, at)];
    };
    const more = [...turn(sameKind), ...turn(near)]
        .filter((g, i, all) => all.findIndex((o) => o.id === g.id) === i)
        .slice(0, MORE)
        .map((g) => ({ id: g.id, title: g.title, image: g.image }));

    const credit = await gameCredit(id);
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd(game, age, categoryLabel(game.category, (key) => translations[defaultLocale][key] ?? key)) }} />
            <PlayGameFrame game={game} suggestions={suggestions} more={more} credit={credit} age={age} />
            <ExpertBadge gameSlug={game.id} />
        </>
    );
}

/** Stable pick per game, so every page does not suggest the same three. */
function hashIndex(id: string, size: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h % size;
}
