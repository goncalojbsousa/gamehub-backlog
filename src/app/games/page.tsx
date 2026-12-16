import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { PLAYCOMBO_CATEGORIES, categoryLabel, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { parseSort, sortCategory } from '@/src/lib/shelves/category';
import { HOME_SHELF_IDS, type HomeShelfId } from '@/src/lib/shelves/shared';
import { categorySignals, shelfLists } from '@/src/lib/shelves/server';
import { playableGames } from '@/src/lib/catalog/studio';
import { addedOrder } from '@/src/data/playcombo-games';
import { PROMOTED_AGE } from '@/src/data/age-ratings';
import { paginate } from '@/src/lib/paginate';
import { GamesView } from './games-view';

/**
 * Games per page — 36 keeps a 76-game category at 3 pages and fills a
 * phone grid. Deliberately NOT exported: Next.js page files reject any
 * named export besides the known route fields (build error: "GAMES_PER_PAGE
 * is not a valid Page export field").
 */
const GAMES_PER_PAGE = 36;

type Search = { category?: string; shelf?: string; page?: string; sort?: string };

function isCategoryId(value: string): value is PlayComboCategoryId {
    return PLAYCOMBO_CATEGORIES.some((category) => category.id === value);
}

function isShelfId(value: string): value is HomeShelfId {
    return (HOME_SHELF_IDS as string[]).includes(value);
}

/**
 * `/games?category=…&page=…` — the full listing behind every category label
 * on the homepage ("Giải đố 76" → all 76 games, paginated like the
 * `giochi-playcombo` reference).
 *
 * `/games?shelf=quick` is the same page for a home shelf ("Giải trí 5 phút"):
 * every game that qualifies, not just the 24 on the rail.
 *
 * Server-side: the arcade catalogue is a static module, so the whole page
 * costs one JSON filter — no IGDB, no session, nothing to force-dynamic.
 * An unknown category 404s rather than silently showing a different shelf.
 */
export async function generateMetadata({
    searchParams,
}: {
    searchParams: Promise<Search>;
}): Promise<Metadata> {
    const { category, shelf } = await searchParams;
    const locale = await localeFromCookie();
    const t = translations[locale];
    const label =
        shelf && isShelfId(shelf)
            ? t[`home.shelf.${shelf}` as TranslationKey]
            : category && isCategoryId(category)
            ? categoryLabel(category, (key: TranslationKey) => t[key] ?? key)
            : null;
    return {
        title: label ? `${label} | Game9K` : `Games | Game9K`,
        description: t['meta.description'],
    };
}

export default async function GamesPage({
    searchParams,
}: {
    searchParams: Promise<Search>;
}) {
    const params = await searchParams;
    const sort = parseSort(params.sort);
    const locale = await localeFromCookie();
    const t = translations[locale];
    const [playable, signals] = await Promise.all([playableGames(), categorySignals()]);

    let list: string;
    let label: string;
    let subtitle: string | undefined;
    let all: PlayComboGame[];
    if (params.shelf !== undefined) {
        const shelf = params.shelf;
        if (!isShelfId(shelf)) notFound();
        list = `shelf=${shelf}`;
        label = t[`home.shelf.${shelf}` as TranslationKey];
        subtitle = t[`home.shelf.${shelf}Sub` as TranslationKey];
        const slugs = (await shelfLists(PROMOTED_AGE))[shelf] ?? [];
        const byId = new Map(playable.map((game) => [game.id, game]));
        const games = slugs.map((slug) => byId.get(slug)).filter((game): game is PlayComboGame => Boolean(game));
        // The default is the shelf's own order, so page 1 opens like the rail did.
        const hidden = new Set(signals.hidden);
        all = sort === 'q' ? games.filter((game) => !hidden.has(game.id)) : sortCategory(games, sort, signals, addedOrder);
    } else {
        const category = params.category ?? PLAYCOMBO_CATEGORIES[0].id;
        if (!isCategoryId(category)) notFound();
        list = `category=${category}`;
        label = categoryLabel(category, (key: TranslationKey) => t[key] ?? key);
        const inCategory = playable.filter((game) => game.category === category);
        // Categories the selection left empty: old links go to the whole arcade.
        if (!inCategory.length) redirect('/play');
        all = sortCategory(inCategory, sort, signals, addedOrder);
    }
    const { items, page, totalPages, total } = paginate(all, Number(params.page), GAMES_PER_PAGE);

    return <GamesView list={list} sort={sort} label={label} subtitle={subtitle} games={items} page={page} totalPages={totalPages} total={total} />;
}
