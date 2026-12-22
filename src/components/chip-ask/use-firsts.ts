'use client';

import type { ActiveIdentity } from '@/src/lib/player/types';
import { authHeaders } from '@/src/lib/player/sync';
import type { FirstLine } from '@/src/lib/chip/firsts';

/** The player's first times. A device the server has not met has none yet; null when they cannot be read. */
export async function fetchFirsts(identity: ActiveIdentity): Promise<FirstLine[] | null> {
    if (identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) return [];
    try {
        const r = await fetch('/api/chip/firsts', { credentials: 'same-origin', cache: 'no-store', headers: identity.kind === 'guest' ? authHeaders(identity) : {} });
        return r.ok ? ((await r.json()) as { firsts: FirstLine[] }).firsts : null;
    } catch {
        return null;
    }
}
