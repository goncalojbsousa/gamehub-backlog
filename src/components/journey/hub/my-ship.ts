/**
 * The player's own ship for parts that share a page (the home card and "Chip nhờ"): one request to
 * /api/journey between them. The answer is kept for a few seconds only, so a later page asks again.
 */
import { authHeaders } from '@/src/lib/player/sync';
import type { ActiveIdentity } from '@/src/lib/player/types';
import type { JourneyPayload } from './model';

const KEEP_MS = 10_000;
let last: { playerId: string; at: number; answer: Promise<JourneyPayload | null> } | null = null;

/** null: the server does not know this device yet, or did not answer. */
export function fetchMyShip(identity: ActiveIdentity): Promise<JourneyPayload | null> {
    if (identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) return Promise.resolve(null);
    if (last && last.playerId === identity.playerId && Date.now() - last.at < KEEP_MS) return last.answer;
    const answer = fetch('/api/journey', { credentials: 'same-origin', cache: 'no-store', headers: identity.kind === 'guest' ? authHeaders(identity) : {} })
        .then((r) => (r.ok ? (r.json() as Promise<JourneyPayload>) : null))
        .catch(() => {
            last = null;
            return null;
        });
    last = { playerId: identity.playerId, at: Date.now(), answer };
    return answer;
}
