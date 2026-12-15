'use client';

import { useEffect, useState } from 'react';
import type { PlayComboGame } from '@/src/data/playcombo';

/**
 * Client-side lookup of arcade games by slug through `/api/arcade?ids=`, so
 * client components never bundle the 2,000-game catalogue. Answers are kept
 * for the page's lifetime: the catalogue only changes with a deploy.
 */
const known = new Map<string, PlayComboGame | null>();

export async function fetchArcadeGames(ids: string[]): Promise<Map<string, PlayComboGame>> {
    const missing = [...new Set(ids)].filter((id) => !known.has(id));
    for (let i = 0; i < missing.length; i += 100) {
        const chunk = missing.slice(i, i + 100);
        try {
            const response = await fetch(`/api/arcade?ids=${chunk.map(encodeURIComponent).join(',')}`);
            const data: { games: PlayComboGame[] } = response.ok ? await response.json() : { games: [] };
            const found = new Map(data.games.map((g) => [g.id, g]));
            for (const id of chunk) known.set(id, found.get(id) ?? null);
        } catch {
            // Leave them unknown; a later call may succeed.
        }
    }
    const out = new Map<string, PlayComboGame>();
    for (const id of ids) {
        const game = known.get(id);
        if (game) out.set(id, game);
    }
    return out;
}

/** The games for these slugs, filled in once `/api/arcade` answers. */
export function useArcadeGames(ids: string[]): Map<string, PlayComboGame> {
    const key = [...new Set(ids)].sort().join(',');
    const [games, setGames] = useState<Map<string, PlayComboGame>>(new Map());
    useEffect(() => {
        if (!key) return;
        let live = true;
        fetchArcadeGames(key.split(',')).then((map) => live && setGames(map));
        return () => {
            live = false;
        };
    }, [key]);
    return games;
}
