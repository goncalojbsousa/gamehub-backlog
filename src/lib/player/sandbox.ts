/**
 * P0 · The sandbox of the game frame on /play/[id].
 *
 * Every game gets scripts, forms, pop-ups (the studio's credits link), pointer
 * and orientation lock. allow-same-origin decides whether the frame keeps its
 * own origin:
 *
 *  - Game9K's own games (public/g/) run on this origin and need it: the page
 *    reads their document for the sound switch and "Play again".
 *  - A game on another origin keeps it. With it, the game gets ITS OWN origin
 *    (its localStorage, IndexedDB and cookies), never ours, so it cannot read
 *    Game9K's. Without it most engines break at start: Unity, Construct and
 *    Godot builds save to localStorage/IndexedDB and throw a SecurityError in
 *    an opaque origin; portal SDKs read localStorage too. Studios only send
 *    addresses on other domains (the submission refuses Game9K's own), so
 *    dropping it would break games for no gain today.
 *  - A third-party game whose address is on Game9K's origin (or a Game9K
 *    subdomain or preview) loses it: same origin + allow-same-origin would let
 *    it read our cookies and storage and remove its own sandbox.
 *
 * When Game9K hosts studio builds itself, they go to a separate cookie-less
 * domain with a strict CSP (docs/nghiep-vu/25-ten-mien-rieng-cho-ban-build.md),
 * so allow-same-origin stays harmless there too.
 */
import { isGame9kHost } from '@/src/lib/studio/hosts';

export const BASE_SANDBOX = 'allow-scripts allow-forms allow-popups allow-pointer-lock allow-orientation-lock';

export interface FrameSandbox {
    sandbox: string;
    /** No allow-same-origin: the frame posts from origin "null". */
    opaque: boolean;
}

export function frameSandbox(gameUrl: string, pageOrigin: string, own: boolean): FrameSandbox {
    const keep = { sandbox: `${BASE_SANDBOX} allow-same-origin`, opaque: false };
    // Our own games may also hand the player a file they asked to keep (the clip of a round, public/g/clip.js).
    if (own) return { sandbox: `${keep.sandbox} allow-downloads`, opaque: false };
    let url: URL;
    try {
        url = new URL(gameUrl, pageOrigin);
    } catch {
        return { sandbox: BASE_SANDBOX, opaque: true };
    }
    let pageHost = '';
    try {
        pageHost = new URL(pageOrigin).hostname;
    } catch {
        /* no page origin: judge by the address alone */
    }
    const ours = url.origin === pageOrigin || isGame9kHost(url.hostname, pageHost ? [pageHost] : []);
    return ours ? { sandbox: BASE_SANDBOX, opaque: true } : keep;
}
