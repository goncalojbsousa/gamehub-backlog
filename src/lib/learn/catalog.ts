/** The approved words of each game's notes, one download per game (src/data/learn, format in ./standard.ts). */
import { GAME_ID_RE } from './notes';
import type { NoteText } from './standard';

/** The reviewed words of one game, downloaded when needed. Empty for a game whose notes Game9K has not approved. */
export async function gameNotes(game: string): Promise<NoteText[]> {
    if (!GAME_ID_RE.test(game)) return [];
    try {
        const file = (await import(`@/src/data/learn/${game}.json`)) as { default?: { notes: NoteText[] }; notes?: NoteText[] };
        return file.default?.notes ?? file.notes ?? [];
    } catch {
        return [];
    }
}
