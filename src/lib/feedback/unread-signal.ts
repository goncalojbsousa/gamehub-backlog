/**
 * The avatar dot for "Góp ý của tôi" (client only). One small request per
 * browser tab every 5 minutes at most, kept in sessionStorage; nothing is
 * sent anywhere but our own /api/feedback/mine. Opening the list clears it.
 */
const KEY = 'g9k:feedback-unread';
const TTL_MS = 5 * 60_000;
export const FEEDBACK_SEEN_EVENT = 'g9k:feedback-seen';

export async function readUnread(): Promise<number> {
    try {
        const cached = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as { n: number; at: number } | null;
        if (cached && Date.now() - cached.at < TTL_MS) return cached.n;
    } catch {
        /* storage off: ask the server */
    }
    const res = await fetch('/api/feedback/mine?count=1', { cache: 'no-store' });
    if (!res.ok) return 0;
    const { unread } = (await res.json()) as { unread: number };
    try {
        sessionStorage.setItem(KEY, JSON.stringify({ n: unread, at: Date.now() }));
    } catch {
        /* private mode */
    }
    return unread;
}

export function clearUnread(): void {
    try {
        sessionStorage.setItem(KEY, JSON.stringify({ n: 0, at: Date.now() }));
    } catch {
        /* private mode */
    }
    window.dispatchEvent(new Event(FEEDBACK_SEEN_EVENT));
}

/** For the avatar: the count now, then 0 once "Góp ý của tôi" is opened. Returns the unsubscribe. */
export function watchUnread(set: (n: number) => void): () => void {
    let live = true;
    readUnread().then((n) => live && set(n), () => undefined);
    const seen = () => set(0);
    window.addEventListener(FEEDBACK_SEEN_EVENT, seen);
    return () => {
        live = false;
        window.removeEventListener(FEEDBACK_SEEN_EVENT, seen);
    };
}
