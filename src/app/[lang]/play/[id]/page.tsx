import { isOwnGame, playPath } from '@/src/data/own-games';
import { inLocale } from '@/src/data/own-games-en';
import { gameJsonLd } from '@/src/lib/catalog/jsonld';
import { blockedForMinors } from '@/src/lib/catalog/minor-blocked';
import type { LocaleCode } from '@/src/constants/locales';
import { localePath } from '@/src/lib/i18n/locale-path';
import { translations } from '@/src/constants/translations';
import { GuideInvite } from '@/src/components/news/guide-invite';
import { GuideVideos } from '@/src/components/guide-videos/guide-videos';
import { WikiInvite } from '@/src/components/wiki/wiki-invite';
import { NewsStrip } from '@/src/components/news/news-strip';
import { EducationGames } from '@/src/components/play/education-games';
import { educationGames } from '@/src/lib/shelves/education';
import { minAge } from '@/src/data/age-ratings';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { categoryLabel, isRemovedGame, LORE_REMOVED_IDS } from '@/src/data/playcombo';
import { shareCover } from '@/src/lib/og/cover';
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
import { JamAwardBadge } from '@/src/components/jams/award-badge';
import { KnowledgeBadge } from '@/src/components/expert/knowledge-badge';
import { MadeByLine } from '@/src/components/made-by/made-by-line';
import { GameVoice, GameVoiceStrip } from '@/src/components/game-voice/game-voice';
import { GameDevlog } from '@/src/components/play/game-devlog';
import { idsFromPlayParam, OWN_GAME_PLAY, playHref } from '@/src/components/play/play-extras';
import { bySimilarity } from './similar';
import { gameAchievements } from '@/src/lib/achievements/catalog';
import { scoreGames } from '@/src/lib/leaderboard/server';
import { DEFAULT_OG_IMAGE, langParam, pageMeta, pageText } from '@/src/lib/seo/meta';
import { breadcrumbJsonLd, jsonLdText } from '@/src/lib/seo/jsonld';
import { gamesHref } from '@/src/lib/shelves/games-route';

/** Games in the "more like this" row under the player. */
const MORE = 8;

/** A game's category in one language. */
const genreOf = (category: Parameters<typeof categoryLabel>[0], locale: LocaleCode): string =>
    categoryLabel(category, (key) => translations[locale][key] ?? translations.vi[key] ?? key);

interface PageProps {
    params: Promise<{ id: string; lang?: string }>;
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

/**
 * S12 · the game behind a `/play/…` segment: its id, or a readable address
 * `<title-slug>-<id>` (playHref). `canonical` is the address it should have.
 */
async function resolve(param: string, finders: Array<typeof findGame>) {
    // The whole segment first, in every catalogue, so `foo-kraken` never opens `kraken`.
    for (const id of idsFromPlayParam(decodeURIComponent(param))) {
        for (const find of finders) {
            const game = await find(id);
            if (game) return { id, game, canonical: playHref(game.id, game.title) };
        }
    }
    return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    const param = p.id;
    const locale = langParam(p);
    const game = (await resolve(param, [findGame]))?.game;
    if (!game) return { title: `${pageText(locale, 'notFound.title')} | Game9K`, robots: { index: false, follow: true } };
    const image = shareCover(game.image);
    return pageMeta({
        title: game.title,
        // The page's language first, then the game's own blurb, in English for most (an own game: Vietnamese, English on /en).
        description: `${pageText(locale, 'seo.playGame.description', { title: game.title, genre: genreOf(game.category, locale).toLowerCase() })} ${inLocale(game, locale).description}`,
        path: playHref(game.id, game.title),
        locale,
        // Covers are square or 4:3: the small card shows them whole.
        images: [image ? { ...image, alt: game.title } : DEFAULT_OG_IMAGE],
        card: 'summary',
        // An older game still opens from its link, but only the selection is offered to search engines.
        // A game an admin took off the shelf shows other games instead: not for the index either.
        noindex: !(isStudioSlug(game.id) || isSelectedGame(game.id)) || (await hiddenSlugs()).includes(game.id),
    });
}

export default async function PlayGamePage({ params }: PageProps) {
    const p = await params;
    const param = p.id;
    const locale = langParam(p);
    const found = await resolve(param, [findGame, findAnyGame]);
    if (!found) notFound();
    const { id } = found;
    // An opaque id (`/play/6z0zgn4rj`) or a stale title moves to the readable address.
    if (`/play/${decodeURIComponent(param)}` !== found.canonical && found.canonical !== playPath(param)) permanentRedirect(localePath(found.canonical, locale));
    const [listed, blocked, catalogue, ratings] = await Promise.all([findGame(id), hiddenSlugs(), playableGames(), ageRatings()]);
    const game = listed ?? found.game;

    // A2: a game off the shelf (a removed card or gambling game, or hidden by an admin).
    // The iframe is the page's main content: start its connection with the HTML.
    const origin = gameOrigin(game.url);
    if (origin) preconnect(origin);

    if (!listed || blocked.includes(id)) {
        const others = catalogue.filter((g) => g.id !== id && !blocked.includes(g.id));
        const at = others.length ? hashIndex(id, others.length) : 0;
        const picks = [0, 1, 2].map((i) => others[(at + i * 7) % others.length]).filter(Boolean);
        return <HiddenGame removed={isRemovedGame(game)} lore={LORE_REMOVED_IDS.has(game.id)} suggestions={picks.map((g) => ({ id: g.id, title: g.title, image: g.image }))} />;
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
        .map((g) => ({ id: g.id, title: g.title, image: g.image, ...(blockedForMinors(g.url) ? { tp: true } : {}) }));

    // "More like this": the same shelf first, then games that train the same
    // skill, in the selection's order turned a little per game so neighbours
    // do not all show the same eight.
    const skill = CATEGORY_SKILLS[game.category]?.[0];
    const near = others.filter((g) => g.category !== game.category && CATEGORY_SKILLS[g.category]?.[0] === skill);
    const turn = (list: typeof others) => {
        const at = list.length ? hashIndex(game.id, list.length) : 0;
        return [...list.slice(at), ...list.slice(0, at)];
    };
    // The first card is "Chơi tiếp": the most alike of the same shelf (S12), the rest turned per game.
    const [closest, ...rest] = bySimilarity(game, turn(sameKind));
    const more = [...(closest ? [closest] : []), ...rest.slice(0, 3), ...turn(near), ...rest.slice(3)]
        .filter((g, i, all) => all.findIndex((o) => o.id === g.id) === i)
        .slice(0, MORE)
        // Chip hoa tiêu offers one of these only when it fits the player's own age.
        .map((g) => ({ id: g.id, title: g.title, image: g.image, url: g.url, ...(g.studio ? { studio: g.studio } : {}), age: minAge(g, ratings[g.id]), ...(blockedForMinors(g.url) ? { tp: true } : {}) }));

    // Bảng xếp hạng only for games with real scores (own games, SDK games); cached 10 minutes.
    const [credit, boards, education, achievements] = await Promise.all([gameCredit(id), scoreGames(), educationGames(), gameAchievements(id, locale)]);
    const genre = genreOf(game.category, locale);
    // Own games: the summary in English on /en, in Vietnamese elsewhere.
    const told = inLocale(game, locale);
    const at = (path: string) => localePath(path, locale);
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: gameJsonLd(told, age, genre, locale) }} />
            {/* Trang chủ › category › game, as search results show the path. */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: jsonLdText(
                        breadcrumbJsonLd([
                            { name: 'Game9K', path: at('/') },
                            { name: genre, path: at(gamesHref({ category: game.category }, 'q', 1)) },
                            { name: game.title },
                        ]),
                    ),
                }}
            />
            <PlayGameFrame
                game={told}
                own={isOwnGame(game.id)}
                ownControls={OWN_GAME_PLAY[game.id]?.controls ?? null}
                suggestions={suggestions}
                more={more}
                credit={credit}
                age={age}
                board={boards[game.id] ?? null}
                achievements={achievements}
                education={<EducationGames games={education} current={game.id} locale={locale} />}
                news={<NewsStrip gameId={game.id} locale={locale} />}
                guide={
                    <>
                        <GuideInvite gameId={game.id} locale={locale} />
                        {/* Doc 159 · Game9K's own clips, and approved YouTube guides for adults. */}
                        <GuideVideos gameSlug={game.id} cover={game.image} path={found.canonical} locale={locale} />
                        {/* Doc 117 · "Đọc trên Wiki", for a game with a wiki page. */}
                        <WikiInvite gameId={game.id} locale={locale} />
                    </>
                }
                notes={
                    // Under the game's summary, in the page's column (not after the footer): the X5
                    // "Tiến sĩ xác nhận" badge with the knowledge label (doc 76) beside it, then the studio's devlog. Each is nothing for a game without it.
                    <>
                        {/* Doc 95 · "Bản mới …: đã làm theo N góp ý"; "Chơi ngay" goes up to the stage. */}
                        <GameVoiceStrip gameSlug={game.id} gameTitle={game.title} locale={locale} play="#stage" />
                        {/* Doc 70 §6 · a game that won an award of a game jam. */}
                        <JamAwardBadge gameSlug={game.id} locale={locale} />
                        <div className="grid gap-4 empty:hidden xl:grid-cols-2 xl:items-start [&>*:only-child]:col-span-full">
                            <ExpertBadge gameSlug={game.id} />
                            <KnowledgeBadge gameSlug={game.id} />
                        </div>
                        {/* Doc 115 · people or AI, part by part, as declared. */}
                        <MadeByLine gameSlug={game.id} own={isOwnGame(game.id)} studio={isStudioSlug(game.id)} locale={locale} />
                        <GameDevlog gameSlug={game.id} />
                        {/* Doc 95 · "Góp ý cùng Chip": tags, the game's ideas and "+1". */}
                        <GameVoice gameSlug={game.id} gameTitle={game.title} locale={locale} />
                    </>
                }
            />
        </>
    );
}

/** Stable pick per game, so every page does not suggest the same three. */
function hashIndex(id: string, size: number): number {
    let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    return h % size;
}
