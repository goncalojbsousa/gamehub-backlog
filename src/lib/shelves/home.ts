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

import { playComboGames } from '@/src/data/playcombo-games';
import type { PlayComboCategoryId } from '@/src/data/playcombo';

export type HomeShelfId = 'quick' | 'brain' | 'friends' | 'fresh';
export const HOME_SHELF_IDS: HomeShelfId[] = ['quick', 'brain', 'friends', 'fresh'];
export const SHELF_SIZE = 24;
/** A shelf with fewer games than this is left out rather than shown half-empty. */
export const SHELF_MIN = 4;
const QUICK_ROUND_MS = 5 * 60_000;
const FRESH_DAYS = 30;
const BRAIN_SKILLS = new Set(['MEMORY', 'LOGIC', 'MATH']);
const AGE_ORDER = ['ALL', '12+', '16+', '18+'];

/** Categories whose rounds are short, used until measured round lengths exist. */
const QUICK_CATEGORIES = new Set<PlayComboCategoryId>(['arcade', '2048', 'match3', 'quiz', 'sports', 'stickman']);

/** Mirror of the curation seed, for when the database cannot be read. */
export const CATEGORY_SKILLS: Record<PlayComboCategoryId, [string, string | null]> = {
    puzzle: ['LOGIC', null],
    '2048': ['LOGIC', 'MATH'],
    mahjong: ['MEMORY', 'LOGIC'],
    match3: ['LOGIC', 'MEMORY'],
    cards: ['MEMORY', 'LOGIC'],
    quiz: ['LANGUAGE', 'MEMORY'],
    shooter: ['REFLEX', null],
    stickman: ['REFLEX', null],
    arcade: ['REFLEX', null],
    racing: ['REFLEX', null],
    sports: ['REFLEX', null],
    platform: ['REFLEX', 'LOGIC'],
    adventure: ['REFLEX', 'LOGIC'],
    girls: ['CREATIVITY', null],
};

export interface ShelfGame {
    slug: string;
    /** Quality score 0..100, null until the nightly job has scored the game. */
    q: number | null;
    /** Rounds in the last 7 days, scaled 0..1 against the busiest game. */
    trend: number;
    /** 1 for a game added today, falling to 0 at 30 days. */
    fresh: number;
    skills: string[];
    age: string;
}

export interface HomeShelves {
    generatedAt: string;
    source: 'db' | 'catalogue';
    shelves: Array<{ id: HomeShelfId; games: ShelfGame[] }>;
}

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

/** Base order before the client's taste: 0.30 Q + 0.15 trend + 0.10 freshness (taste is 0.45). */
export function baseScore(g: ShelfGame): number {
    return 0.3 * ((g.q ?? 50) / 100) + 0.15 * g.trend + 0.1 * g.fresh;
}

/**
 * Tie-break while signals are empty: the provider's order within each
 * category, interleaved across categories (1st of each, then 2nd of each…),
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

const byBase = (a: ShelfGame, b: ShelfGame) => baseScore(b) - baseScore(a) || catalogueRank(a.slug) - catalogueRank(b.slug);

export function assembleShelves(
    rows: CurationRow[],
    signals: { q: Map<string, number>; rounds: Map<string, number>; medianRoundMs: Map<string, number> },
    now: Date,
    ageLimit: string
): HomeShelves['shelves'] {
    const category = new Map(playComboGames.map((g) => [g.id, g.category]));
    const maxRounds = Math.max(1, ...signals.rounds.values());
    const visible = rows.filter(
        (r) => category.has(r.gameSlug) && ['FEATURED', 'SHELF', 'TRIAL'].includes(r.shelf) && ageAllowed(r.ageRating, ageLimit)
    );
    const toGame = (r: CurationRow): ShelfGame => {
        const ageDays = (now.getTime() - r.updatedAt.getTime()) / 86_400_000;
        return {
            slug: r.gameSlug,
            q: signals.q.get(r.gameSlug) ?? null,
            trend: (signals.rounds.get(r.gameSlug) ?? 0) / maxRounds,
            fresh: r.shelf === 'TRIAL' ? Math.max(0, 1 - ageDays / FRESH_DAYS) : 0,
            skills: [r.primarySkill, r.secondarySkill].filter((s): s is string => Boolean(s)),
            age: r.ageRating,
        };
    };

    const quick = visible.filter((r) => {
        const median = signals.medianRoundMs.get(r.gameSlug);
        return median !== undefined ? median <= QUICK_ROUND_MS : QUICK_CATEGORIES.has(category.get(r.gameSlug)!);
    });
    const brain = visible.filter((r) => r.primarySkill !== null && BRAIN_SKILLS.has(r.primarySkill));
    const friends = visible.filter((r) => r.hasResultSdk);
    const fresh = visible.filter((r) => r.shelf === 'TRIAL' && now.getTime() - r.updatedAt.getTime() <= FRESH_DAYS * 86_400_000);

    const pick = (list: CurationRow[]) => list.map(toGame).sort(byBase).slice(0, SHELF_SIZE * 2);
    const all: HomeShelves['shelves'] = [
        { id: 'quick', games: pick(quick) },
        { id: 'brain', games: pick(brain) },
        { id: 'friends', games: pick(friends) },
        { id: 'fresh', games: pick(fresh) },
    ];
    return all.filter((s) => s.games.length >= SHELF_MIN);
}

/** Shelves from the bundled catalogue alone: used when the database is unreachable. */
export function catalogueShelves(ageLimit: string, now: Date = new Date()): HomeShelves {
    const rows: CurationRow[] = playComboGames
        .filter((g) => g.category !== 'cards')
        .map((g) => ({
            gameSlug: g.id,
            shelf: 'SHELF',
            ageRating: g.category === 'shooter' ? '12+' : 'ALL',
            primarySkill: CATEGORY_SKILLS[g.category]?.[0] ?? null,
            secondarySkill: CATEGORY_SKILLS[g.category]?.[1] ?? null,
            hasResultSdk: false,
            updatedAt: new Date(0),
        }));
    const empty = { q: new Map(), rounds: new Map(), medianRoundMs: new Map() };
    return { generatedAt: now.toISOString(), source: 'catalogue', shelves: assembleShelves(rows, empty, now, ageLimit) };
}
