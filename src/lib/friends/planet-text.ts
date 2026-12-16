/**
 * S1 · Planet greeting (N11): the line strangers read when they visit a planet on the map (N10).
 * Pure, so the settings form and the tests share it.
 */

export const GREETING_MAX = 120;

/** One line, 120 characters, no links. */
export function cleanGreeting(text: string): string | null {
    const out = text
        .replace(/https?:\/\/\S+/gi, ' ')
        .replace(/www\.\S+/gi, ' ')
        .replace(/\b[\w-]+(\.[\w-]+)*\.(com|vn|net|org|io|me|xyz|info|link|app|gg|tv|co|ly|to|site|online|store)\b\S*/gi, ' ')
        // As cleanText in rules.ts, which must not be imported here: it would bring node:crypto to the browser.
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, GREETING_MAX);
    return out || null;
}
