/**
 * The Game9K study-note standard, version 1 (docs/nghiep-vu/101-chip-goi-y-va-so-tay-hoc-tap.md §4): one file,
 * `g9k-notes.json`, beside a game's index.html, for Game9K's own games and every studio's alike.
 *
 *   { "version": 1, "notes": [
 *     { "id": "vitamin-c", "kind": "tip" | "found", "title": { "vi": "…", "en": "…" }, "text": { "vi": "…", "en": "…" },
 *       "formula": "…"?, "care": { "vi": "…", "en": "…" }?, "source": "…"? } ] }
 *
 * The game sends an id with G9K.learn('vitamin-c'). Game9K shows the words of its own reviewed copy
 * (src/data/learn/<game>.json), never text that arrives from a frame. Pure: the checker on
 * /playground/test-game and the tools in tools/learn read the same rules.
 */

export const NOTES_FILE = 'g9k-notes.json';
export const NOTES_VERSION = 1;
/** A note's id, as public/g/g9k.js lets it through. */
export const NOTE_ID_RE = /^[a-z0-9][a-z0-9-]{0,39}$/;
export const NOTE_LIMITS = { notes: 60, title: 80, text: 500, formula: 80, source: 300 } as const;

export interface Words {
    vi: string;
    en: string;
}
export interface NoteText {
    id: string;
    /** tip: explained when the player was stuck. found: something the player worked out or met. */
    kind: 'tip' | 'found';
    title: Words;
    /** Chemical formula or equation, plain ("2H2O → 2H2 + O2"). */
    formula?: string;
    text: Words;
    /** Safety, said beside heat, acids, tools… */
    care?: Words;
    /** Where the knowledge comes from: for the reviewer, not shown to players. */
    source?: string;
}

export type NoteProblem = 'json' | 'version' | 'empty' | 'many' | 'id' | 'twice' | 'kind' | 'words' | 'long' | 'plain' | 'field' | 'illness';
export interface NoteError {
    code: NoteProblem;
    /** The note's id, or its place in the list ("#3"). */
    note?: string;
    field?: string;
}

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const FIELDS = new Set(['id', 'kind', 'title', 'text', 'formula', 'care', 'source']);
/** Links, addresses and tags: notes are plain words. */
const NOT_PLAIN = /<[a-z/!]|https?:|www\.|[\u0000-\u0008\u000b-\u001f]/i;
/** docs/quy-tac/02: outside a game's own science book this illness is not named. */
const ILLNESS = /ung thư|\bcancer/i;

/** Every problem of a notes file; `notes` is empty unless there is none. */
export function checkNotes(input: string | unknown): { errors: NoteError[]; notes: NoteText[] } {
    let data: unknown = input;
    if (typeof input === 'string') {
        try {
            data = JSON.parse(input);
        } catch {
            return { errors: [{ code: 'json' }], notes: [] };
        }
    }
    if (!isObject(data)) return { errors: [{ code: 'json' }], notes: [] };
    if (data.version !== NOTES_VERSION) return { errors: [{ code: 'version' }], notes: [] };
    if (!Array.isArray(data.notes) || !data.notes.length) return { errors: [{ code: 'empty' }], notes: [] };
    if (data.notes.length > NOTE_LIMITS.notes) return { errors: [{ code: 'many' }], notes: [] };

    const errors: NoteError[] = [];
    const seen = new Set<string>();
    data.notes.forEach((n: unknown, i: number) => {
        const note = isObject(n) && typeof n.id === 'string' && NOTE_ID_RE.test(n.id) ? n.id : `#${i + 1}`;
        const say = (code: NoteProblem, field?: string) => void errors.push({ code, note, ...(field ? { field } : {}) });
        if (!isObject(n)) return say('words');
        if (note !== n.id) say('id');
        else if (seen.has(note)) say('twice');
        seen.add(note);
        if (n.kind !== 'tip' && n.kind !== 'found') say('kind');
        for (const key of Object.keys(n)) if (!FIELDS.has(key)) say('field', key);
        const text = (value: unknown, field: string, max: number) => {
            if (typeof value !== 'string' || !value.trim()) return say('words', field);
            if (value.length > max) say('long', field);
            if (field !== 'source' && NOT_PLAIN.test(value)) say('plain', field);
            if (ILLNESS.test(value)) say('illness', field);
        };
        const words = (value: unknown, field: string, max: number) => {
            text(isObject(value) ? value.vi : undefined, `${field}.vi`, max);
            text(isObject(value) ? value.en : undefined, `${field}.en`, max);
        };
        words(n.title, 'title', NOTE_LIMITS.title);
        words(n.text, 'text', NOTE_LIMITS.text);
        if (n.care !== undefined) words(n.care, 'care', NOTE_LIMITS.text);
        if (n.formula !== undefined) text(n.formula, 'formula', NOTE_LIMITS.formula);
        if (n.source !== undefined) text(n.source, 'source', NOTE_LIMITS.source);
    });
    return { errors, notes: errors.length ? [] : (data.notes as NoteText[]) };
}
