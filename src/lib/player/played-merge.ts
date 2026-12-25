export interface PlayedRow {
    gameSlug: string;
    rounds: number;
    lastPlayedAt: Date;
}

/** One row per game (an account may hold several players), the most recently played first. */
export function mergePlayed(rows: readonly PlayedRow[]): PlayedRow[] {
    const bySlug = new Map<string, PlayedRow>();
    for (const r of rows) {
        const prev = bySlug.get(r.gameSlug);
        bySlug.set(r.gameSlug, prev
            ? { gameSlug: r.gameSlug, rounds: prev.rounds + r.rounds, lastPlayedAt: r.lastPlayedAt > prev.lastPlayedAt ? r.lastPlayedAt : prev.lastPlayedAt }
            : { ...r });
    }
    return [...bySlug.values()].sort((a, b) => b.lastPlayedAt.getTime() - a.lastPlayedAt.getTime() || a.gameSlug.localeCompare(b.gameSlug));
}
