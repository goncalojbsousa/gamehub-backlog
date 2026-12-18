/**
 * A1 · Client-side ordering of a home shelf by the player's taste.
 *
 *   score = 0.45 × taste + 0.30 × Q + 0.15 × trend + 0.10 × freshness
 *
 * Taste comes from the skills of the games this device has played (rounds,
 * primary skill counts fully, secondary half). With no play yet every game's
 * taste is 0.5, so the server's order stands. 10–15% of the slots go to
 * "discovery" picks from outside the top of the list, stable for a player
 * within a day: games in their soft-launch trial first (E2), then games with
 * Q ≥ 65 once Q exists.
 */

import { baseScore, demotedLast, type ShelfGame } from './shared';

export const DISCOVERY_Q = 65;
export const DISCOVERY_SLOTS = [4, 12, 20];

export type SkillWeights = Map<string, number>;

export function skillWeights(played: Array<{ skills: string[]; rounds: number }>): SkillWeights {
    const raw = new Map<string, number>();
    for (const p of played) {
        p.skills.forEach((skill, i) => raw.set(skill, (raw.get(skill) ?? 0) + p.rounds * (i === 0 ? 1 : 0.5)));
    }
    const max = Math.max(0, ...raw.values());
    if (max === 0) return new Map();
    return new Map([...raw].map(([k, v]) => [k, v / max]));
}

export function taste(game: ShelfGame, weights: SkillWeights): number {
    if (weights.size === 0 || game.skills.length === 0) return 0.5;
    const primary = weights.get(game.skills[0]) ?? 0;
    const secondary = game.skills[1] ? (weights.get(game.skills[1]) ?? 0) : 0;
    return Math.min(1, primary + 0.5 * secondary);
}

function seeded(seed: string): () => number {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    return () => {
        h = Math.imul(h ^ (h >>> 15), 2246822507);
        h = Math.imul(h ^ (h >>> 13), 3266489909);
        h ^= h >>> 16;
        return (h >>> 0) / 4294967296;
    };
}

export function orderShelf(games: ShelfGame[], weights: SkillWeights, size: number, seed: string): ShelfGame[] {
    // Taste reorders within each kind: an ad-walled game (HTMLGames) never climbs above the others.
    const ranked = [...games].sort(
        (a, b) => demotedLast(a, b) || 0.45 * taste(b, weights) + baseScore(b) - (0.45 * taste(a, weights) + baseScore(a)) || a.rank - b.rank
    );
    const head = ranked.slice(0, size);
    const anyQ = games.some((g) => g.q !== null);
    const rest = ranked.slice(size);
    const trials = rest.filter((g) => g.trial);
    const pool = rest.filter((g) => !g.trial && !g.demoted && (!anyQ || (g.q ?? 0) >= DISCOVERY_Q));
    const rand = seeded(seed);
    for (const slot of DISCOVERY_SLOTS) {
        const from = trials.length > 0 ? trials : pool;
        if (slot >= head.length || from.length === 0) break;
        const [pick] = from.splice(Math.floor(rand() * from.length), 1);
        head.splice(slot, 0, pick);
        head.length = Math.min(head.length, size);
    }
    return head;
}
