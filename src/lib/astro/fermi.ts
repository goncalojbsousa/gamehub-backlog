/**
 * Tuần lễ Ba Vật Thể · Chíp hỏi: "Vũ trụ rộng thế, sao chưa ai gọi mình?" (nghịch lý Fermi).
 * An open question: the player (or the group) answers in their own words. No right or wrong, no
 * score. The text follows the rules of other player text (one line, no links) and is only ever
 * shown to its author and the members of the group it was written in. Pure, client-safe.
 */

export const FERMI_MAX = 280;
export const FERMI_MIN = 2;

/** One line, at most 280 characters, no links. Null when nothing is left. */
export function cleanAnswer(text: string): string | null {
    const out = text
        .replace(/https?:\/\/\S+/gi, ' ')
        .replace(/www\.\S+/gi, ' ')
        .replace(/\b[\w-]+(\.[\w-]+)*\.(com|vn|net|org|io|me|xyz|info|link|app|gg|tv|co|ly|to|site|online|store)\b\S*/gi, ' ')
        .replace(/[\u0000-\u001f\u007f]+/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, FERMI_MAX)
        .trim();
    return out.length >= FERMI_MIN ? out : null;
}

/**
 * Short scientific ideas to read after answering (never "the answer"). Keys of `tb.fermi.idea.*`.
 * Each is a real hypothesis discussed by scientists, told the hopeful way.
 */
export const FERMI_IDEAS = ['far', 'notYet', 'rare', 'listening'] as const;
export type FermiIdea = (typeof FERMI_IDEAS)[number];
