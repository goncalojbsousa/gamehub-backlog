import { fetchGamesBySearchFilter } from "@/src/services/igdbServices/searchGamesFilters";
import { searchArcadeGames, PAGE_ARCADE_LIMIT } from "@/src/lib/searchArcade";
import { hiddenSlugs, withoutHidden } from "@/src/lib/shelves/hidden";
import { searchStudioGames } from "@/src/lib/catalog/studio";
import { buildGamePlan, looksLikeIntent } from "@/src/lib/gamePlan";
import { SearchPage } from "@/src/app/search/search";
import { localeFromCookie } from "@/src/lib/localeFromCookie";
import { translations } from "@/src/constants/translations";

interface SearchProps {
    searchParams: Promise<{
        term?: string;
        genres?: string;
        themes?: string;
        platforms?: string;
        perspectives?: string;
        gameModes?: string;
        /** Optional one-line context from whoever shared the plan (design S9). */
        note?: string;
    }>;
}

export async function generateMetadata({ searchParams }: SearchProps) {
    const params = await searchParams;
    const t = translations[await localeFromCookie()];
    const term = params.term || t["nav.search"];
    return {
        title: `${term} | Game9K`,
        description: t["meta.description"],
    };
}

/**
 * IGDB is the one source here that can be down. Its failure is reported to the
 * page instead of thrown, so the arcade hits and the plan still render.
 */
async function loadIgdbGames(
    term: string,
    filters: Parameters<typeof fetchGamesBySearchFilter>[1],
): Promise<{ games: Game[]; failed: boolean }> {
    try {
        return { games: await fetchGamesBySearchFilter(term, filters), failed: false };
    } catch (error) {
        console.error('[search] Unable to load games from IGDB:', error instanceof Error ? error.message : error);
        return { games: [], failed: true };
    }
}

const Search: React.FC<SearchProps> = async ({ searchParams }) => {
    const params = await searchParams;
    const term = params.term || "";

    const filters = {
        genres: params.genres ? params.genres.split(',') : [],
        themes: params.themes ? params.themes.split(',') : [],
        platforms: params.platforms ? params.platforms.split(',') : [],
        perspectives: params.perspectives ? params.perspectives.split(',') : [],
        gameModes: params.gameModes ? params.gameModes.split(',') : [],
    };

    // The arcade is a static module, so this resolves in the same tick and needs
    // no network - it is computed before the IGDB call on purpose, so the fast
    // source is never queued behind the slow one.
    // E2: studio games (a few rows from the database, cached) lead the hits.
    const arcadeGames = term
        ? (await withoutHidden([...(await searchStudioGames(term)), ...searchArcadeGames(term, Number.MAX_SAFE_INTEGER)])).slice(0, PAGE_ARCADE_LIMIT)
        : [];
    // The plan is built here because it picks from the whole catalogue.
    const plan = term && looksLikeIntent(term) ? buildGamePlan(term, await hiddenSlugs()) : null;

    const { games, failed: igdbFailed } = term
        ? await loadIgdbGames(term, filters)
        : { games: [], failed: false };

    return (
        <SearchPage
            term={term}
            note={params.note ?? null}
            games={games}
            igdbFailed={igdbFailed}
            arcadeGames={arcadeGames}
            plan={plan}
            initialFilters={filters}
        />
    );
};

export default Search;