/**
 * The study notebook (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md): shapes and pure steps shared by
 * the play page, the server and /me/notebook. A note is known by its game and its id; its reviewed words
 * are in src/data/learn/<game>.json, in the format of ./standard.ts, for own games and studio games alike.
 */
import { NOTE_ID_RE } from './standard';

/** TrackEvent of a note met in a game: { gameSlug, note }. No new table; it moves with the player on sign-in. */
export const LEARN_EVENT = 'learn_note';
export const GAME_ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

/** "g9k-molecule-lab/hands-o" → ISO time it was first met. */
export type NoteBook = Record<string, string>;

export const noteKey = (game: string, note: string): string => `${game}/${note}`;
export function splitKey(key: string): { game: string; note: string } | null {
    const [game, note, more] = key.split('/');
    return more === undefined && GAME_ID_RE.test(game ?? '') && NOTE_ID_RE.test(note ?? '') ? { game, note } : null;
}

/** Every note once, with the first time it was met. */
export function mergeBooks(...books: readonly (NoteBook | null | undefined)[]): NoteBook {
    const out: NoteBook = {};
    for (const book of books)
        for (const [key, at] of Object.entries(book ?? {})) if (splitKey(key) && (!out[key] || at < out[key])) out[key] = at;
    return out;
}

/** Games in the order they were last learnt from, each with its note ids, newest first. */
export function byGame(book: NoteBook): { game: string; notes: string[] }[] {
    const out = new Map<string, string[]>();
    for (const [key] of Object.entries(book).sort((a, b) => b[1].localeCompare(a[1]) || a[0].localeCompare(b[0]))) {
        const at = splitKey(key);
        if (at) out.set(at.game, [...(out.get(at.game) ?? []), at.note]);
    }
    return [...out].map(([game, notes]) => ({ game, notes }));
}

/** "Ca(OH)2" → [["Ca(OH)", false], ["2", true]]: the small numbers of a formula, never the ones in front. */
export function formulaParts(formula: string): [text: string, small: boolean][] {
    return formula
        .split(/(?<=[A-Za-z)])(\d+)/)
        .filter(Boolean)
        .map((part, i, all) => [part, i > 0 && /^\d+$/.test(part) && /[A-Za-z)]$/.test(all[i - 1])]);
}
