import 'server-only';
import { cache } from 'react';
import { revalidateTag, unstable_cache } from 'next/cache';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import { within } from '@/src/lib/within';
import { readVoice } from './db';
import type { GameVoice } from './rules';

const tagOf = (slug: string) => `game-voice:${slug}`;

/**
 * Tags and ideas of one game for its (cached) page, or null when the database cannot answer:
 * the page is then simply without them. The cache tag lies on the page too, so an admin's change
 * rebuilds that one game's page at once, and a new build of a studio's game (CATALOG_TAG) its number; taps show within 10 minutes. No per-instance memo
 * (`cachedRead`): it would rebuild the page from the answer before the change.
 */
export const gameVoice = cache(async (slug: string): Promise<GameVoice | null> => {
    try {
        return await within(4000, unstable_cache(readVoice, ['game-voice-v2'], { revalidate: 600, tags: [tagOf(slug), CATALOG_TAG] })(slug));
    } catch (error) {
        console.error('[game-voice] database read failed', error);
        return null;
    }
});

export const refreshVoice = (slug: string): void => revalidateTag(tagOf(slug));
