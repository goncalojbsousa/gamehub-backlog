/**
 * S5 · N1 "Mới ra mắt · Tiến sĩ xác nhận" (docs/nghiep-vu/19-trang-chu-n1.md §4).
 * Server only: the playable list comes from page.tsx. Pure, so it is tested
 * without a database.
 */
import { PROMOTED_AGE, minAge } from '@/src/data/age-ratings';
import type { PlayComboGame } from '@/src/data/playcombo';

export const VERIFIED_ROW_SIZE = 12;

/**
 * The verified games still on the shelf, newest verification first (the order
 * `expertVerifiedSlugs()` gives), without games above the home page's age.
 * Empty when nothing is verified: the row is then left out, never shown empty.
 */
export function verifiedRow(
    slugs: readonly string[],
    games: readonly PlayComboGame[],
    ratings: Readonly<Record<string, string>> = {},
    size: number = VERIFIED_ROW_SIZE,
): PlayComboGame[] {
    const byId = new Map(games.map((g) => [g.id, g]));
    const limit = parseInt(PROMOTED_AGE, 10);
    const out: PlayComboGame[] = [];
    for (const slug of new Set(slugs)) {
        const game = byId.get(slug);
        if (!game || minAge(game, ratings[game.id]) > limit) continue;
        out.push(game);
        if (out.length >= size) break;
    }
    return out;
}
