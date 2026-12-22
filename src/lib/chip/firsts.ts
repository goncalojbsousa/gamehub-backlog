/**
 * Sổ tay hành trình · "Lần đầu chơi" (docs/nghiep-vu/75-sua-tram-9kship.md §8.1): the first game a
 * player finished a round of in each category, and for each skill. Worked out again from the play
 * history on every read, like the data badges; nothing of its own is stored. Pure.
 */

export interface PlayedGame {
    gameSlug: string;
    title: string;
    /** ISO time the game was first played. */
    at: string;
    category: string | null;
    skill: string | null;
}

export interface FirstLine {
    kind: 'game' | 'skill';
    /** Category id ("puzzle") or skill ("LOGIC"). */
    id: string;
    gameSlug: string;
    title: string;
    at: string;
}

/** Shelves whose name says "card games": the book leaves those lines out (docs/quy-tac/02 A1). */
const QUIET_CATEGORIES = new Set(['cards', 'mahjong']);

/** Oldest first. A game may open two lines: its category and its skill. */
export function firstsOf(played: readonly PlayedGame[]): FirstLine[] {
    const out: FirstLine[] = [];
    const seen = new Set<string>();
    const add = (kind: FirstLine['kind'], id: string | null, g: PlayedGame) => {
        if (!id || seen.has(`${kind}:${id}`)) return;
        seen.add(`${kind}:${id}`);
        out.push({ kind, id, gameSlug: g.gameSlug, title: g.title, at: g.at });
    };
    for (const g of [...played].sort((a, b) => a.at.localeCompare(b.at) || a.gameSlug.localeCompare(b.gameSlug))) {
        add('game', g.category && !QUIET_CATEGORIES.has(g.category) ? g.category : null, g);
        add('skill', g.skill, g);
    }
    return out;
}

/** The line for the result card: this game opened a new category. The answer may be from before or after this round reached the server. */
export function isFirstOfCategory(lines: readonly FirstLine[], category: string, gameSlug: string): boolean {
    if (QUIET_CATEGORIES.has(category)) return false;
    const line = lines.find((l) => l.kind === 'game' && l.id === category);
    return !line || line.gameSlug === gameSlug;
}
