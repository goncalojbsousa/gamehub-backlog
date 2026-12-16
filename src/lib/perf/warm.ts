import { preconnect } from 'react-dom';

/**
 * Opens the connection to a game's host while the player is still deciding:
 * on pointer-over, focus or touch of its card, and on the play page itself.
 * A third-party game iframe pays DNS + TLS before its first byte (often
 * 300-600 ms on a phone); doing that during the hover hides most of it.
 * React de-duplicates the hint, and the set below keeps us from asking twice.
 */
const warmed = new Set<string>();

export function gameOrigin(url: string | undefined | null): string | null {
    if (!url || url.startsWith('/')) return null;
    try {
        const { origin } = new URL(url);
        return origin.startsWith('https://') ? origin : null;
    } catch {
        return null;
    }
}

/**
 * True when the player asked the browser to save data, or the connection is
 * 2G-class: then hover warm-ups are skipped (quicklink's rule), since a card
 * that is only pointed at may never be opened.
 */
export function lowData(): boolean {
    if (typeof navigator === 'undefined') return false;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    return Boolean(connection?.saveData) || connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g';
}

export function warmGame(url: string | undefined | null): void {
    if (lowData()) return;
    const origin = gameOrigin(url);
    if (!origin || warmed.has(origin)) return;
    warmed.add(origin);
    preconnect(origin);
}
