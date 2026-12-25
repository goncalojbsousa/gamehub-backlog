import { searchArcadeGames, PAGE_ARCADE_LIMIT } from "@/src/lib/searchArcade";
import { isUnverifiedLoreQuery } from "@/src/lib/search/lore";
import { ageRatings, hiddenSlugs, withoutHidden } from "@/src/lib/shelves/hidden";
import { answerQuestion, answerRead, PLAN_AXIS, readQuestion } from "@/src/lib/search/finder";
import { foldAsk } from "@/src/lib/search/ask";
import { subjectOf } from "@/src/lib/learn/subjects";
import { clarify } from "@/src/lib/search/clarify";
import { searchStudioGames } from "@/src/lib/catalog/studio";
import { buildGamePlan, looksLikeIntent } from "@/src/lib/gamePlan";
import { SearchPage } from "@/src/app/[lang]/search/search";
import { playNowGames } from "@/src/lib/shelves/server";
import { langParam } from "@/src/lib/seo/meta";
import { translations } from "@/src/constants/translations";
import { bannerVisible, vnDayAt } from "@/src/lib/love-season/campaign";

interface SearchProps {
    searchParams: Promise<{
        term?: string;
        /** `?q=` is what people and other sites type by habit: read it as `term`. */
        q?: string;
        /** Optional one-line context from whoever shared the plan (design S9). */
        note?: string;
        /** Doc 38 · "Bỏ qua, gợi ý luôn": answer without asking back. */
        skip?: string;
        /** Doc 38 · the term grew from a clarifying card (for counting only). */
        via?: string;
    }>;
}

export async function generateMetadata({ searchParams, params: route }: SearchProps & { params: Promise<{ lang?: string }> }) {
    const params = await searchParams;
    const t = translations[langParam(await route)];
    const term = params.term || params.q || t["nav.search"];
    // Result pages are endless and thin: Google asks sites to keep them out of the index.
    return {
        title: `${term} | Game9K`,
        description: t["meta.description"],
        alternates: { canonical: "/search" },
        robots: { index: false, follow: true },
    };
}

/**
 * Games to play only: the PC/console results and their filters were
 * dropped on 17/12/2026. Old links with `genres=`, `platforms=`… still open,
 * the extra parameters are ignored.
 */
const Search: React.FC<SearchProps> = async ({ searchParams }) => {
    const params = await searchParams;
    // One space between words, none around: "học anh văn " is "học anh văn".
    const term = (params.term || params.q || "").replace(/\s+/g, ' ').trim();
    // A8: aliens and unverified mysteries find nothing and build no plan; the
    // page offers games to play now instead.
    const lore = term ? isUnverifiedLoreQuery(term) : false;

    // The finder reads the question the same way the box does while typing.
    // "Lộ trình rèn trí nhớ" asks for a plan even when it is too short to read as
    // a goal: the skill names the plan's axis.
    const read = term ? readQuestion(term) : null;
    const subject = read ? subjectOf(read) : null;
    const planText = !term || lore ? null : looksLikeIntent(term) || (subject && (read?.study || read?.path)) ? term : read?.path && read.skill ? `${term} ${PLAN_AXIS[read.skill]}` : null;

    // E2: studio games (a few rows from the database, cached) lead the hits.
    // The plan is built here because it picks from the whole catalogue.
    const [hits, plan, finder] = term
        ? await Promise.all([
              lore
                  ? []
                  : searchStudioGames(term)
                        .then((studio) => withoutHidden([...studio, ...searchArcadeGames(term, Number.MAX_SAFE_INTEGER)]))
                        .then((hits) => hits.slice(0, PAGE_ARCADE_LIMIT)),
              planText
                  ? Promise.all([hiddenSlugs(), ageRatings()]).then(([hidden, ratings]) => {
                        const built = buildGamePlan(planText, hidden, ratings, read ? { subject, age: read.age } : undefined);
                        // A subject with no game yet: the finder says so; a plan made of other games would not teach it.
                        if (subject && !built.subject) return null;
                        return { ...built, intent: { ...built.intent, text: term } };
                    })
                  : null,
              lore ? null : Promise.all([hiddenSlugs(), ageRatings()]).then(([hidden, ratings]) => answerQuestion(term, { hidden, ratings })),
          ])
        : [[], null, null];

    // A subject is answered by its own games; below them only games whose title holds the words typed.
    const asked = foldAsk(term);
    const arcadeGames = subject ? hits.filter((g) => foldAsk(g.title).includes(asked)) : hits;

    // Doc 38 · a vague question ("chơi gì", "game nhẹ nhàng") gets one or two
    // short questions with ready answers instead of a guessed list.
    const skip = params.skip === "1";
    const asking = read && !lore && !plan ? clarify(read, { skip }) : null;
    // Skipped with nothing understood ("chơi gì"): the selection's best, said as such.
    const skippedVague = skip && !!read && !!finder && !finder.values.length && !read.rest && !plan;
    const answer = skippedVague
        ? { ...answerRead(read, { hidden: await hiddenSlugs(), ratings: await ageRatings(), anyway: true }), withoutValue: {} }
        : finder;
    const showFinder = !!answer && (answer.values.length > 0 || (asking?.cards.length ?? 0) > 0 || (skippedVague && answer.picks.length > 0));
    const fallback = arcadeGames.length === 0 && !skippedVague && !(subject && finder?.picks.length);

    return (
        <SearchPage
            // A new search is a new page: the box follows the address.
            key={term}
            term={term}
            note={params.note ?? null}
            arcadeGames={arcadeGames}
            suggestions={fallback ? await playNowGames() : []}
            plan={plan}
            // Mùa Giáng Sinh is on: the plan offers its page as a next step.
            season={plan ? bannerVisible(vnDayAt(Date.now())) : false}
            finder={showFinder ? answer : null}
            asking={showFinder && asking?.cards.length ? asking : null}
            via={skip ? "skip" : params.via === "ask" ? "ask" : "direct"}
        />
    );
};

export default Search;