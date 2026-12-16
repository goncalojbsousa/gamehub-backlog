import { fetchGamesBySearchFilter } from "@/src/services/igdbServices/searchGamesFilters";
import { searchArcadeGames, PAGE_ARCADE_LIMIT } from "@/src/lib/searchArcade";
import { ageRatings, hiddenSlugs, withoutHidden } from "@/src/lib/shelves/hidden";
import { answerQuestion, PLAN_AXIS, readQuestion } from "@/src/lib/search/finder";
import { searchStudioGames } from "@/src/lib/catalog/studio";
import { buildGamePlan, looksLikeIntent } from "@/src/lib/gamePlan";
import { SearchPage } from "@/src/app/search/search";
import { playNowGames } from "@/src/lib/shelves/server";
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
 * IGDB is the slow source and the one that can be down. The answer is handed to
 * the page as a promise that never rejects, so the arcade hits and the plan are
 * on screen while it is still under way; `null` means it could not be asked.
 */
async function loadIgdbGames(
    term: string,
    filters: Parameters<typeof fetchGamesBySearchFilter>[1],
): Promise<Game[] | null> {
    // Same characters the IGDB search accepts; "Dr. Mario?" is a fair question.
    const query = term.replace(/[^\p{L}\p{N} :_\-']/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 100);
    if (!query) return [];
    try {
        return await fetchGamesBySearchFilter(query, filters);
    } catch (error) {
        console.error('[search] Unable to load games from IGDB:', error instanceof Error ? error.message : error);
        return null;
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

    // Started first and not awaited: everything below is quick, and the page
    // goes out without waiting for this one.
    const igdb = term ? loadIgdbGames(term, filters) : null;

    // The finder reads the question the same way the box does while typing.
    // "Lộ trình rèn trí nhớ" asks for a plan even when it is too short to read as
    // a goal: the skill names the plan's axis.
    const read = term ? readQuestion(term) : null;
    const planText = !term ? null : looksLikeIntent(term) ? term : read?.path && read.skill ? `${term} ${PLAN_AXIS[read.skill]}` : null;

    // E2: studio games (a few rows from the database, cached) lead the hits.
    // The plan is built here because it picks from the whole catalogue.
    const [arcadeGames, plan, finder] = term
        ? await Promise.all([
              searchStudioGames(term)
                  .then((studio) => withoutHidden([...studio, ...searchArcadeGames(term, Number.MAX_SAFE_INTEGER)]))
                  .then((hits) => hits.slice(0, PAGE_ARCADE_LIMIT)),
              planText
                  ? hiddenSlugs().then((hidden) => {
                        const built = buildGamePlan(planText, hidden);
                        return { ...built, intent: { ...built.intent, text: term } };
                    })
                  : null,
              Promise.all([hiddenSlugs(), ageRatings()]).then(([hidden, ratings]) => answerQuestion(term, { hidden, ratings })),
          ])
        : [[], null, null];

    return (
        <SearchPage
            // A new search is a new page: the box and the filters follow the address.
            key={JSON.stringify([term, filters])}
            term={term}
            note={params.note ?? null}
            igdb={igdb}
            arcadeGames={arcadeGames}
            suggestions={arcadeGames.length === 0 ? await playNowGames() : []}
            plan={plan}
            finder={finder && finder.values.length ? finder : null}
            initialFilters={filters}
        />
    );
};

export default Search;