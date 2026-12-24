/**
 * /family · Gia đình & Kids (owner 20/12/2026): rows of games for children and for playing
 * together, like the kids sections of Poki and CrazyGames. Server only: it reads the whole
 * catalogue. Every game here is for everyone (minimum age 0, after the admin's rating), on the
 * shelf (the little ones' row also takes from the open catalogue), not a dice game (A2), nothing
 * spooky (A8) and not hidden; HTMLGames' ad-walled games go last.
 *
 * Rows, by way of playing (the catalogue has no finer age data than "for everyone"):
 *   little   · made for small children (the maker says "kids", "baby", "toddler"…): the selection
 *              first, then the open catalogue (still for everyone and not hidden), where most are
 *   together · two on one device: a parent and a child, two siblings
 *   learn    · memory, numbers, words and logic, Game9K's own first
 *   calm     · jigsaws and gentle puzzles, no clock to beat
 *   move     · sport and racing for everyone
 */
import { minAge } from '@/src/data/age-ratings';
import { openPlayComboGames, playComboGames } from '@/src/data/playcombo-games';
import { ownGames, RETIRED_OWN_GAMES } from '@/src/data/own-games';
import { isAdWalledGame, type PlayComboGame } from '@/src/data/playcombo';
import selection from '@/src/data/selection.json';
import { HOME_EXCLUDED, OWN_TOGETHER_IDS, OWNER_TOGETHER_IDS, TOGETHER_IDS, trim } from './lobby';

export const FAMILY_ROWS = ['little', 'together', 'learn', 'calm', 'move'] as const;
export type FamilyRowId = (typeof FAMILY_ROWS)[number];
export interface FamilyRow {
    id: FamilyRowId;
    games: PlayComboGame[];
}

const ROW_SIZE = 12;
/** Longer, so a phone can swipe through every own game for two; a laptop shows the first 10 or 12 (GameRail). */
const TOGETHER_SIZE = OWN_TOGETHER_IDS.length + OWNER_TOGETHER_IDS.length;
/** Below this a row is not worth a heading (same floor as the home shelves). */
const ROW_MIN = 4;

const LITTLE = /\b(kids?|baby|babies|toddlers?|preschool|kindergarten|for children)\b/i;
/** Nothing spooky next to the little ones' games, even where the catalogue allows it (A8). */
const SPOOKY = /\b(tomb|ghosts?|ghouls?|zombies?|skulls?|horror|haunted|monsters?|halloween|vampires?|witch(es)?|demons?|dead)\b/i;
const CALM = /\b(jigsaw|puzzles?|hidden objects?|coloring|colouring|paint|bubble|connect|sort)\b/i;
/** Own games for the learn row, in this order: memory, numbers, then logic. */
const OWN_LEARN = ['g9k-lat-the', 'g9k-tinh-nham', 'g9k-noi-so', 'g9k-2048', 'g9k-sudoku', 'g9k-gap-chuoi', 'g9k-xep-bi', 'g9k-o-an-quan', 'g9k-co-caro', 'g9k-co-vua-thang-dau'];

const rank = new Map((selection as string[]).map((id, i) => [id, i]));
const byRank = (a: PlayComboGame, b: PlayComboGame) =>
    Number(isAdWalledGame(a)) - Number(isAdWalledGame(b)) || (rank.get(a.id) ?? Infinity) - (rank.get(b.id) ?? Infinity);

export function buildFamilyRows(hidden: ReadonlySet<string> = new Set(), ratings: Record<string, string> = {}): FamilyRow[] {
    const ok = (g: PlayComboGame) =>
        !hidden.has(g.id) && !HOME_EXCLUDED.has(g.id) && !RETIRED_OWN_GAMES.has(g.id) && minAge(g, ratings[g.id]) === 0 && !SPOOKY.test(g.title);
    const all = playComboGames.filter(ok);
    const byId = new Map(all.map((g) => [g.id, g]));
    const ids = (list: readonly string[]) => list.map((id) => byId.get(id)).filter((g): g is PlayComboGame => Boolean(g));
    const own = new Set(ownGames.map((g) => g.id));
    const catalogue = all.filter((g) => !own.has(g.id)).sort(byRank);

    // A game shows in one row only, so the five rows never repeat a game.
    const used = new Set<string>();
    const take = (games: PlayComboGame[], size = ROW_SIZE) => {
        const out: PlayComboGame[] = [];
        for (const g of games) {
            if (out.length >= size) break;
            if (used.has(g.id)) continue;
            used.add(g.id);
            out.push(g);
        }
        return out;
    };

    const rows: Record<FamilyRowId, PlayComboGame[]> = {
        together: take(ids([...OWN_TOGETHER_IDS.slice(0, 6), ...OWNER_TOGETHER_IDS, ...OWN_TOGETHER_IDS.slice(6), ...TOGETHER_IDS]), TOGETHER_SIZE),
        little: take([
            ...catalogue.filter((g) => LITTLE.test(g.title)),
            ...openPlayComboGames.filter((g) => ok(g) && !own.has(g.id) && LITTLE.test(g.title)).sort(byRank),
        ]),
        learn: take([...ids(OWN_LEARN), ...catalogue.filter((g) => g.category === 'quiz' || g.category === 'memory')]),
        calm: take(catalogue.filter((g) => g.category === 'puzzle' || g.category === 'match3' || CALM.test(g.title))),
        move: take(catalogue.filter((g) => g.category === 'sports' || g.category === 'racing')),
    };
    return FAMILY_ROWS.map((id) => ({ id, games: rows[id].map(trim) })).filter((r) => r.games.length >= ROW_MIN);
}
