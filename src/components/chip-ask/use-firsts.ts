'use client';

import type { ActiveIdentity } from '@/src/lib/player/types';
import { authHeaders } from '@/src/lib/player/sync';
import type { FirstLine } from '@/src/lib/chip/firsts';
import type { NewsPageData } from '@/src/lib/chip/news';

export interface LogbookData {
    firsts: FirstLine[];
    news: NewsPageData[];
}

/** The player's logbook. A device the server has not met has an empty one; null when it cannot be read. */
export async function fetchLogbook(identity: ActiveIdentity, news = false): Promise<LogbookData | null> {
    if (identity.kind === 'ephemeral' || (identity.kind === 'guest' && !identity.registered)) return { firsts: [], news: [] };
    try {
        const r = await fetch(`/api/chip/firsts${news ? '?news=1' : ''}`, { credentials: 'same-origin', cache: 'no-store', headers: identity.kind === 'guest' ? authHeaders(identity) : {} });
        return r.ok ? ((await r.json()) as LogbookData) : null;
    } catch {
        return null;
    }
}
