import { cachedRead } from '@/src/lib/cachedRead';
import { fetchGamesList } from './getGames';

export type IgdbListType = 'popular' | 'recent' | 'upcoming';

/**
 * One IGDB list (12 games), shared by the homepage and `/pc` and kept for an
 * hour. Each list is cached on its own, so one that fails does not take the
 * others down; a failed or empty answer leaves the last good list in place,
 * and an empty result means "leave the shelf out".
 */
export const igdbList = cachedRead(
    'igdbList',
    async (type: IgdbListType): Promise<Game[]> => {
        const games = (await fetchGamesList([type], 12)).flat();
        if (games.length === 0) throw new Error(`IGDB list "${type}" is empty`);
        return games;
    },
    () => [],
    ['igdb-list-v1'],
    { revalidate: 3600, timeoutMs: 15_000 }
);
