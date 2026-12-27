/**
 * A1 · Need-based home shelves, server side.
 *
 * The server knows the catalogue and its curation, not the viewer: it returns
 * the slugs of each shelf with the signals the client needs (Q, 7-day trend,
 * freshness, skills). The client re-orders by taste from local play data, so
 * the answer is the same for everyone and is cached for 10 minutes.
 *
 * Spec: docs/nghiep-vu/02-nghiep-vu-giai-doan-1.md A1.
 */

import { isSelectedGame, openPlayComboGames, playComboGames } from '@/src/data/playcombo-games';
import { isAdWalledGame, type PlayComboCategoryId, type PlayComboGame } from '@/src/data/playcombo';
import { ageLabel } from '@/src/data/age-ratings';
import { isOwnGame, OWN_GAME_SKILLS } from '@/src/data/own-games';
import { CATEGORY_SKILLS, SHELF_MIN, SHELF_SIZE, baseScore, demotedLast, type HomeShelfId, type HomeShelves, type ShelfGame } from './shared';

export * from './shared';

const QUICK_ROUND_MS = 5 * 60_000;
const FRESH_DAYS = 30;
/** Trial games sent beyond a shelf's 48 ranked games. */
const MAX_TRIAL_EXTRA = 12;
const BRAIN_SKILLS = new Set(['MEMORY', 'LOGIC', 'MATH']);
const AGE_ORDER = ['ALL', '12+', '16+', '18+'];

/** Categories whose rounds are short, used until measured round lengths exist. */
const QUICK_CATEGORIES = new Set<PlayComboCategoryId>(['arcade', '2048', 'match3', 'quiz', 'sports', 'stickman']);

interface CurationRow {
    gameSlug: string;
    shelf: string;
    ageRating: string;
    primarySkill: string | null;
    secondarySkill: string | null;
    hasResultSdk: boolean;
    updatedAt: Date;
}

export function ageAllowed(rating: string, limit: string): boolean {
    const r = AGE_ORDER.indexOf(rating);
    const l = AGE_ORDER.indexOf(limit);
    return r >= 0 && l >= 0 && r <= l;
}

/**
 * Tie-break while signals are empty: the selection's order (best first) within
 * each category, interleaved across categories (1st of each, then 2nd of each…),
 * so a shelf opens on a mix rather than on one category.
 */
const CATALOGUE_RANK = (() => {
    const seen = new Map<string, number>();
    const keyed = playComboGames.map((g, i) => {
        const n = seen.get(g.category) ?? 0;
        seen.set(g.category, n + 1);
        return { id: g.id, key: n * 10_000 + i };
    });
    keyed.sort((a, b) => a.key - b.key);
    return new Map(keyed.map((k, rank) => [k.id, rank]));
})();
export const catalogueRank = (slug: string) => CATALOGUE_RANK.get(slug) ?? Number.MAX_SAFE_INTEGER;

const byBase = (a: ShelfGame, b: ShelfGame) => demotedLast(a, b) || baseScore(b) - baseScore(a) || a.rank - b.rank;

export function assembleShelves(
    rows: CurationRow[],
    signals: { q: Map<string, number>; rounds: Map<string, number>; medianRoundMs: Map<string, number> },
    now: Date,
    ageLimit: string,
    studio: PlayComboGame[] = [],
    /** Every game that qualifies (the "see all" page) instead of what a rail needs. */
    whole = false
): HomeShelves['shelves'] {
    // E2: approved studio games (TRIAL) take part like any other game.
    // An admin can feature a game that is not in the selection; otherwise only the selection is shown.
    const catalogue = [...studio, ...openPlayComboGames];
    const category = new Map(catalogue.map((g) => [g.id, g.category]));
    const added = new Map(catalogue.flatMap((g) => (g.added ? [[g.id, Date.parse(g.added)] as const] : [])));
    const studioIds = new Set(studio.map((g) => g.id));
    const adWalled = new Set(catalogue.filter(isAdWalledGame).map((g) => g.id));
    // A trial is a studio's new game; the old catalogue import also used that shelf name.
    const onTrial = (r: CurationRow) => r.shelf === 'TRIAL' && studioIds.has(r.gameSlug);
    const listed = (r: CurationRow) => r.shelf === 'FEATURED' || isSelectedGame(r.gameSlug) || studioIds.has(r.gameSlug);
    const maxRounds = Math.max(1, ...signals.rounds.values());
    const known = new Set(rows.map((r) => r.gameSlug));
    // A newly selected game shows before it has a curation row of its own.
    const visible = [...rows, ...catalogueRows().filter((r) => !known.has(r.gameSlug))]
        .filter((r) => category.has(r.gameSlug) && listed(r) && ['FEATURED', 'SHELF', 'TRIAL'].includes(r.shelf))
        // The floor in data/age-ratings.ts counts even where the admin left "ALL".
        .map((r) => ({ ...r, ageRating: ageLabel({ id: r.gameSlug, category: category.get(r.gameSlug)! }, r.ageRating) ?? 'ALL' }))
        .filter((r) => ageAllowed(r.ageRating, ageLimit));
    const toGame = (r: CurationRow): ShelfGame => {
        const ageDays = (now.getTime() - r.updatedAt.getTime()) / 86_400_000;
        return {
            slug: r.gameSlug,
            q: signals.q.get(r.gameSlug) ?? null,
            trend: (signals.rounds.get(r.gameSlug) ?? 0) / maxRounds,
            fresh: onTrial(r) ? Math.max(0, 1 - ageDays / FRESH_DAYS) : 0,
            skills: [r.primarySkill, r.secondarySkill].filter((s): s is string => Boolean(s)),
            age: r.ageRating,
            // What the admin features leads among games of equal score.
            rank: r.shelf === 'FEATURED' ? -1 : catalogueRank(r.gameSlug),
            ...(onTrial(r) ? { trial: true } : {}),
            ...(adWalled.has(r.gameSlug) ? { demoted: true } : {}),
        };
    };

    const quick = visible.filter((r) => {
        const median = signals.medianRoundMs.get(r.gameSlug);
        return median !== undefined ? median <= QUICK_ROUND_MS : QUICK_CATEGORIES.has(category.get(r.gameSlug)!);
    });
    const brain = visible.filter((r) => r.primarySkill !== null && BRAIN_SKILLS.has(r.primarySkill));
    const friends = visible.filter((r) => r.hasResultSdk);
    // The day a game arrived: a studio's trial by its curation row, everything else by the catalogue's `added`.
    const arrived = (r: CurationRow) => (onTrial(r) ? r.updatedAt.getTime() : added.get(r.gameSlug) ?? 0);
    const fresh = visible.filter((r) => now.getTime() - arrived(r) <= FRESH_DAYS * 86_400_000);
    const at = new Map(fresh.map((r) => [r.gameSlug, arrived(r)]));
    // "Mới lên kệ" alone is read newest first; games of the same day keep the base order.
    const newestFirst = (a: ShelfGame, b: ShelfGame) => demotedLast(a, b) || at.get(b.slug)! - at.get(a.slug)! || byBase(a, b);

    // Trial games below the cut still ride along (a few at most), so the client
    // can give them the discovery slots (E2: 10–15% of a shelf).
    const pick = (list: CurationRow[], order = byBase) => {
        const sorted = list.map(toGame).sort(order);
        if (whole) return sorted;
        const top = sorted.slice(0, SHELF_SIZE * 2);
        return [...top, ...sorted.slice(SHELF_SIZE * 2).filter((g) => g.trial).slice(0, MAX_TRIAL_EXTRA)];
    };
    const all: HomeShelves['shelves'] = [
        { id: 'quick', games: pick(quick) },
        { id: 'brain', games: pick(brain) },
        { id: 'friends', games: pick(friends) },
        { id: 'fresh', games: pick(fresh, newestFirst) },
    ];
    return all.filter((s) => s.games.length >= SHELF_MIN);
}

/** Curation rows made up from the bundled catalogue, for when the database is unreachable. */
function catalogueRows(): CurationRow[] {
    return playComboGames.map((g) => ({
        gameSlug: g.id,
        shelf: 'SHELF',
        ageRating: ageLabel(g) ?? 'ALL',
        primarySkill: (OWN_GAME_SKILLS[g.id] ?? CATEGORY_SKILLS[g.category])?.[0] ?? null,
        secondarySkill: (OWN_GAME_SKILLS[g.id] ?? CATEGORY_SKILLS[g.category])?.[1] ?? null,
        hasResultSdk: isOwnGame(g.id),
        updatedAt: new Date(0),
    }));
}
const noSignals = () => ({ q: new Map(), rounds: new Map(), medianRoundMs: new Map() });

/** Shelves from the bundled catalogue alone: used when the database is unreachable. */
export function catalogueShelves(ageLimit: string, now: Date = new Date()): HomeShelves {
    return withGames({ generatedAt: now.toISOString(), source: 'catalogue', shelves: assembleShelves(catalogueRows(), noSignals(), now, ageLimit) });
}

/** Slugs of every game on each shelf, in shelf order: the "see all" pages. */
export type ShelfLists = Partial<Record<HomeShelfId, string[]>>;
export const toLists = (shelves: HomeShelves['shelves']): ShelfLists => Object.fromEntries(shelves.map((s) => [s.id, s.games.map((g) => g.slug)]));
export const catalogueLists = (ageLimit: string, now: Date = new Date()): ShelfLists =>
    toLists(assembleShelves(catalogueRows(), noSignals(), now, ageLimit, [], true));

/** Attach card data for every shelf game (descriptions trimmed for the payload). */
export function withGames(data: Omit<HomeShelves, 'games'>, studio: PlayComboGame[] = []): HomeShelves {
    const slugs = new Set(data.shelves.flatMap((s) => s.games.map((g) => g.slug)));
    const games: PlayComboGame[] = [...studio, ...openPlayComboGames]
        .filter((g) => slugs.has(g.id))
        .map((g) => ({ id: g.id, title: g.title, url: g.url, image: g.image, category: g.category, ...(g.added ? { added: g.added } : {}), ...(g.studio ? { studio: g.studio } : {}), description: g.description.length > 160 ? `${g.description.slice(0, 157)}…` : g.description }));
    return { ...data, games };
}
