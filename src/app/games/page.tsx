import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { localeFromCookie } from '@/src/lib/localeFromCookie';
import { translations, type TranslationKey } from '@/src/constants/translations';
import { PLAYCOMBO_CATEGORIES, categoryLabel, type PlayComboCategoryId } from '@/src/data/playcombo';
import { parseSort, sortCategory } from '@/src/lib/shelves/category';
import { categorySignals } from '@/src/lib/shelves/server';
import { playableGames } from '@/src/lib/catalog/studio';
import { paginate } from '@/src/lib/paginate';
import { GamesView } from './games-view';

/**
 * Games per page — 36 keeps a 76-game category at 3 pages and fills a
 * phone grid. Deliberately NOT exported: Next.js page files reject any
 * named export besides the known route fields (build error: "GAMES_PER_PAGE
 * is not a valid Page export field").
 */
const GAMES_PER_PAGE = 36;

type Search = { category?: string; page?: string; sort?: string };

function isCategoryId(value: string): value is PlayComboCategoryId {
    return PLAYCOMBO_CATEGORIES.some((category) => category.id === value);
}

/**
 * `/games?category=…&page=…` — the full listing behind every category label
 * on the homepage ("Giải đố 76" → all 76 games, paginated like the
 * `giochi-playcombo` reference).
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
    const { category } = await searchParams;
    const locale = await localeFromCookie();
    const t = translations[locale];
    const label =
        category && isCategoryId(category)
            ? categoryLabel(category, (key: TranslationKey) => t[key] ?? key, locale)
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
    const category = params.category ?? PLAYCOMBO_CATEGORIES[0].id;
    if (!isCategoryId(category)) notFound();

    const pageRaw = Number(params.page);
    const sort = parseSort(params.sort);
    const all = sortCategory((await playableGames()).filter((game) => game.category === category), sort, await categorySignals());
    const { items, page, totalPages, total } = paginate(all, pageRaw, GAMES_PER_PAGE);

    const locale = await localeFromCookie();
    const t = translations[locale];
    const label = categoryLabel(category, (key: TranslationKey) => t[key] ?? key, locale);

    return (
        <GamesView
            categoryId={category}
            sort={sort}
            label={label}
            games={items}
            page={page}
            totalPages={totalPages}
            total={total}
        />
    );
}
