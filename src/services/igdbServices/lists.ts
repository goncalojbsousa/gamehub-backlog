import { cachedRead } from '@/src/lib/cachedRead';
import { paginate, type PageSlice } from '@/src/lib/paginate';
import { attachPrices, fetchGamesList } from './getGames';

export type IgdbListType = 'popular' | 'recent' | 'upcoming';
export const IGDB_LIST_TYPES: readonly IgdbListType[] = ['popular', 'recent', 'upcoming'];

// IGDB allows four requests a second, and a build asks for all lists at once:
// one refused request must not cost the homepage its shelf.
async function load(type: IgdbListType, limit: number, withPrices: boolean): Promise<Game[]> {
    const ask = async () => (await fetchGamesList([type], limit, withPrices)).flat();
    const games = await ask().catch(async () => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        return ask();
    });
    if (games.length === 0) throw new Error(`IGDB list "${type}" is empty`);
    return games;
}

/**
 * One IGDB list (12 games), shared by the homepage and `/pc` and kept for an
 * hour. Each list is cached on its own, so one that fails does not take the
 * others down; a failed or empty answer leaves the last good list in place,
 * and an empty result means "leave the shelf out".
 */
export const igdbList = cachedRead(
    'igdbList',
    (type: IgdbListType): Promise<Game[]> => load(type, 12, true),
    () => [],
    ['igdb-list-v2-safe'],
    { revalidate: 3600, timeoutMs: 15_000 }
);

/** The most IGDB gives in one answer. */
const WHOLE_LIST = 500;
export const IGDB_PER_PAGE = 36;

/**
 * The whole list behind a shelf title, asked for once an hour and cut into
 * pages here: the pages never overlap, and turning one costs IGDB nothing.
 * Only what a card shows is kept, which also fits the cache's 2 MB limit.
 */
const wholeList = cachedRead(
    'igdbWholeList',
    async (type: IgdbListType): Promise<Game[]> =>
        (await load(type, WHOLE_LIST, false)).map((game) => ({
            id: game.id,
            name: game.name,
            slug: game.slug,
            cover: game.cover,
            genres: game.genres,
            platforms: game.platforms,
            first_release_date: game.first_release_date,
            total_rating: game.total_rating,
            // 13 = Steam, the one site prices are looked up by.
            websites: game.websites?.filter((site) => site.type === 13),
        }) as Game),
    () => [],
    ['igdb-whole-list-v2-safe'],
    { revalidate: 3600, timeoutMs: 15_000 }
);

const pricedPage = cachedRead(
    'igdbPagePrices',
    async (type: IgdbListType, page: number) => attachPrices(paginate(await wholeList(type), page, IGDB_PER_PAGE).items),
    () => [],
    ['igdb-page-prices-v1'],
    { revalidate: 3600, timeoutMs: 3000 }
);

/** One page of `/pc/<type>`. Without prices when those are slow; empty when IGDB has no answer. */
export async function igdbListPage(type: IgdbListType, rawPage: number): Promise<PageSlice<Game>> {
    const slice = paginate(await wholeList(type), rawPage, IGDB_PER_PAGE);
    if (slice.total === 0) return slice;
    const priced = new Map((await pricedPage(type, slice.page)).map((game) => [game.id, game]));
    return { ...slice, items: slice.items.map((game) => priced.get(game.id) ?? game) };
}
