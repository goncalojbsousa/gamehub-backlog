import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { defaultLocale } from '@/src/constants/locales';
import { PLAYCOMBO_CATEGORIES, categoryLabel, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { parseSort, sortCategory } from '@/src/lib/shelves/category';
import { HOME_SHELF_IDS, type HomeShelfId } from '@/src/lib/shelves/shared';
import { categorySignals, shelfLists } from '@/src/lib/shelves/server';
import { playableGames } from '@/src/lib/catalog/studio';
import { addedOrder } from '@/src/data/playcombo-games';
import { PROMOTED_AGE } from '@/src/data/age-ratings';
import { paginate } from '@/src/lib/paginate';
import { gamesHref } from '@/src/lib/shelves/games-route';
import { GamesView } from '../../../../games-view';

/**
 * Games per page — 36 keeps a 76-game category at 3 pages and fills a
 * phone grid. Deliberately NOT exported: Next.js page files reject any
 * named export besides the known route fields.
 */
const GAMES_PER_PAGE = 36;

type Params = { list: string; sort: string; page: string };

/**
 * `/games?category=…&page=…` and `/games?shelf=…` — every game of one arcade
 * category or one home shelf, paginated. The middleware rewrites those
 * addresses to this route (`/games/v/category.puzzle/q/2`), so the browser
 * keeps the familiar URL while the page is cached like `/play/[id]`:
 * nothing here reads cookies or headers, and the heading is named on the
 * client in the player's language. An unknown list 404s.
 */
export const revalidate = 600;
export function generateStaticParams(): Params[] {
    return [];
}

function parseList(list: string): { shelf: HomeShelfId } | { category: PlayComboCategoryId } | null {
    let text: string;
    try {
        text = decodeURIComponent(list);
    } catch {
        return null;
    }
    if (text === 'category') return { category: PLAYCOMBO_CATEGORIES[0].id };
    const dot = text.indexOf('.');
    const kind = text.slice(0, dot);
    const id = text.slice(dot + 1);
    if (dot < 0) return null;
    if (kind === 'shelf' && (HOME_SHELF_IDS as string[]).includes(id)) return { shelf: id as HomeShelfId };
    if (kind === 'category' && PLAYCOMBO_CATEGORIES.some((c) => c.id === id)) return { category: id as PlayComboCategoryId };
    return null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const { list, sort, page } = await params;
    const heading = parseList(list);
    const t = translations[defaultLocale];
    const label = !heading
        ? null
        : 'shelf' in heading
          ? t[`home.shelf.${heading.shelf}` as TranslationKey]
          : categoryLabel(heading.category, (key: TranslationKey) => t[key] ?? key);
    return {
        title: label ? `${label} | Game9K` : `Games | Game9K`,
        description: t['meta.description'],
        alternates: heading ? { canonical: gamesHref(heading, parseSort(sort), Number(page)) } : undefined,
    };
}

export default async function GamesPage({ params }: { params: Promise<Params> }) {
    const raw = await params;
    const heading = parseList(raw.list);
    if (!heading) notFound();
    const sort = parseSort(raw.sort);
    const [playable, signals] = await Promise.all([playableGames(), categorySignals()]);

    let all: PlayComboGame[];
    if ('shelf' in heading) {
        const slugs = (await shelfLists(PROMOTED_AGE))[heading.shelf] ?? [];
        const byId = new Map(playable.map((game) => [game.id, game]));
        const games = slugs.map((slug) => byId.get(slug)).filter((game): game is PlayComboGame => Boolean(game));
        // The default is the shelf's own order, so page 1 opens like the rail did.
        const hidden = new Set(signals.hidden);
        all = sort === 'q' ? games.filter((game) => !hidden.has(game.id)) : sortCategory(games, sort, signals, addedOrder);
    } else {
        const inCategory = playable.filter((game) => game.category === heading.category);
        // Categories the selection left empty: old links go to the whole arcade.
        if (!inCategory.length) redirect('/play');
        all = sortCategory(inCategory, sort, signals, addedOrder);
    }
    const { items, page, totalPages, total } = paginate(all, Number(raw.page), GAMES_PER_PAGE);
    const list = 'shelf' in heading ? `shelf=${heading.shelf}` : `category=${heading.category}`;

    return <GamesView list={list} sort={sort} heading={heading} games={items} page={page} totalPages={totalPages} total={total} />;
}
