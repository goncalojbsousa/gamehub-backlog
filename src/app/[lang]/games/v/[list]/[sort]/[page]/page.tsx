import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { translations, type TranslationKey } from '@/src/constants/translations';
import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { PLAYCOMBO_CATEGORIES, categoryLabel, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { parseSort, sortCategory } from '@/src/lib/shelves/category';
import { HOME_SHELF_IDS, type HomeShelfId } from '@/src/lib/shelves/shared';
import { categorySignals, loadSpeed, shelfLists } from '@/src/lib/shelves/server';
import { withFit } from '@/src/lib/shelves/weight';
import { LIGHT_SCRIPT } from '@/src/lib/device/light-script';
import { knowledgeCheckedSlugs } from '@/src/lib/expert/knowledge-checked';
import { playableGames } from '@/src/lib/catalog/studio';
import { addedOrder } from '@/src/data/playcombo-games';
import { PROMOTED_AGE } from '@/src/data/age-ratings';
import { paginate } from '@/src/lib/paginate';
import { FACT_CHECKED, gamesHref } from '@/src/lib/shelves/games-route';
import { GamesView } from '../../../../games-view';
import { langParam, pageMeta, pageText } from '@/src/lib/seo/meta';
import { breadcrumbJsonLd, itemListJsonLd, jsonLdText } from '@/src/lib/seo/jsonld';
import { playHref } from '@/src/components/play/play-extras';

/**
 * Games per page — 36 keeps a 76-game category at 3 pages and fills a
 * phone grid. Deliberately NOT exported: Next.js page files reject any
 * named export besides the known route fields.
 */
const GAMES_PER_PAGE = 36;

type Params = { list: string; sort: string; page: string; lang?: string };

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

function parseList(list: string): { shelf: HomeShelfId | typeof FACT_CHECKED } | { category: PlayComboCategoryId } | null {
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
    if (kind === 'shelf' && id === FACT_CHECKED) return { shelf: FACT_CHECKED };
    if (kind === 'shelf' && (HOME_SHELF_IDS as string[]).includes(id)) return { shelf: id as HomeShelfId };
    if (kind === 'category' && PLAYCOMBO_CATEGORIES.some((c) => c.id === id)) return { category: id as PlayComboCategoryId };
    return null;
}

function labelOf(heading: NonNullable<ReturnType<typeof parseList>>, locale: LocaleCode): string {
    const t = translations[locale];
    if ('shelf' in heading && heading.shelf === FACT_CHECKED) return t['kc.badge.title'];
    return 'shelf' in heading ? t[`home.shelf.${heading.shelf}` as TranslationKey] : categoryLabel(heading.category, (key: TranslationKey) => t[key] ?? key);
}

/** Every game of the list in the asked order; null for a category the selection left empty, or no checked game yet. */
async function listGames(heading: NonNullable<ReturnType<typeof parseList>>, sort: ReturnType<typeof parseSort>): Promise<PlayComboGame[] | null> {
    const [playable, signals] = await Promise.all([playableGames(), categorySignals()]);
    if ('shelf' in heading) {
        const slugs = heading.shelf === FACT_CHECKED ? await knowledgeCheckedSlugs() : (await shelfLists(PROMOTED_AGE))[heading.shelf] ?? [];
        const byId = new Map(playable.map((game) => [game.id, game]));
        const games = slugs.map((slug) => byId.get(slug)).filter((game): game is PlayComboGame => Boolean(game));
        // The default is the shelf's own order, so page 1 opens like the rail did.
        const hidden = new Set(signals.hidden);
        const shown = sort === 'q' ? games.filter((game) => !hidden.has(game.id)) : sortCategory(games, sort, signals, addedOrder);
        return heading.shelf === FACT_CHECKED && !shown.length ? null : shown;
    }
    const inCategory = playable.filter((game) => game.category === heading.category);
    return inCategory.length ? sortCategory(inCategory, sort, signals, addedOrder) : null;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
    const raw = await params;
    const heading = parseList(raw.list);
    if (!heading) return { robots: { index: false, follow: true } };
    const sort = parseSort(raw.sort);
    const all = (await listGames(heading, sort)) ?? [];
    const { page, total } = paginate(all, Number(raw.page), GAMES_PER_PAGE);
    const locale = langParam(raw);
    const label = labelOf(heading, locale);
    const values = { label: label.toLowerCase(), count: total };
    return pageMeta({
        title: `${pageText(locale, 'seo.games.title', values)}${page > 1 ? ` · ${pageText(locale, 'seo.page', { page })}` : ''}`,
        description: pageText(locale, 'seo.games.description', values),
        locale,
        // Another order shows the same games: the default order is the one to keep.
        path: gamesHref(heading, 'q', sort === 'q' ? page : 1),
    });
}

export default async function GamesPage({ params }: { params: Promise<Params> }) {
    const raw = await params;
    const heading = parseList(raw.list);
    if (!heading) notFound();
    const sort = parseSort(raw.sort);
    const all = await listGames(heading, sort);
    // Categories the selection left empty, and the checked list before its first game: go to the whole arcade.
    const locale = langParam(raw);
    if (!all) redirect(localePath('/play', locale));
    const { items, page, totalPages, total } = paginate(all, Number(raw.page), GAMES_PER_PAGE);
    const list = 'shelf' in heading ? `shelf=${heading.shelf}` : `category=${heading.category}`;
    const fit = withFit(await loadSpeed());

    const label = labelOf(heading, locale);
    const at = (path: string) => localePath(path, locale);
    return (
        <>
            {/* The games of this page, in order, and the way back (schema.org ItemList, BreadcrumbList). */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLdText([
                        itemListJsonLd(label, items.map((game) => at(playHref(game.id, game.title))), (page - 1) * GAMES_PER_PAGE + 1),
                        breadcrumbJsonLd([{ name: 'Game9K', path: at('/') }, { name: pageText(locale, 'seo.play.title'), path: at('/play') }, { name: label }]),
                    ]),
                }}
            />
            {/* Doc 80: before the grid is painted, so a light device never sees the cards move. */}
            {sort === 'q' ? <script dangerouslySetInnerHTML={{ __html: LIGHT_SCRIPT }} /> : null}
            <GamesView list={list} sort={sort} heading={heading} games={items.map(fit)} page={page} totalPages={totalPages} total={total} factChecked={(await knowledgeCheckedSlugs()).length > 0} />
        </>
    );
}
