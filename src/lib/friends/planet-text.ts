/**
 * S1 · Planet greeting (N11): the line strangers read when they visit a planet on the map (N10).
 * Pure, so the settings form and the tests share it.
 */

import { cleanText } from './rules';

export const GREETING_MAX = 120;

/** One line, 120 characters, no links. */
export function cleanGreeting(text: string): string | null {
    const out = cleanText(
        text
            .replace(/https?:\/\/\S+/gi, ' ')
            .replace(/www\.\S+/gi, ' ')
            .replace(/\b[\w-]+(\.[\w-]+)*\.(com|vn|net|org|io|me|xyz|info|link|app|gg|tv|co|ly|to|site|online|store)\b\S*/gi, ' '),
        GREETING_MAX,
    );
    return out || null;
}
