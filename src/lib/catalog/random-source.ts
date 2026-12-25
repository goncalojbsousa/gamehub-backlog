import type { PlayComboGame } from '@/src/data/playcombo';
import { playableGames } from '@/src/lib/catalog/studio';
import { ageRatings, hiddenSlugs } from '@/src/lib/shelves/hidden';
import { randomPool, type RandomPoolInput } from './random-pool';

/**
 * The pool of `randomPool`, read from the catalogue, studio games, hidden
 * slugs and admin ratings. Server only (the catalogue never reaches the browser).
 */
export async function loadRandomPool(opts: Pick<RandomPoolInput, 'category' | 'not' | 'keep'> = {}): Promise<PlayComboGame[]> {
    const [games, hidden, ratings] = await Promise.all([playableGames(), hiddenSlugs(), ageRatings()]);
    return randomPool({ games, hidden, ratings, ...opts });
}
