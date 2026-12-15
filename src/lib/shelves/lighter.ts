/**
 * F4 · Pick the games to offer while a game loads slowly: highest load-speed
 * score T first (unknown counts as 80, the unmeasured default), and among
 * equals a stable per-game rotation so every page does not offer the same few.
 * Pure, shared with tests.
 */
export function pickLighter<G extends { id: string }>(pool: readonly G[], speed: Record<string, number>, offset: number, count: number): G[] {
    const n = pool.length;
    return pool
        .map((g, i) => ({ g, t: speed[g.id] ?? 80, rank: (i - offset + n) % Math.max(n, 1) }))
        .sort((a, b) => b.t - a.t || a.rank - b.rank)
        .slice(0, count)
        .map((x) => x.g);
}
