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

export function warmGame(url: string | undefined | null): void {
    const origin = gameOrigin(url);
    if (!origin || warmed.has(origin)) return;
    warmed.add(origin);
    preconnect(origin);
}
