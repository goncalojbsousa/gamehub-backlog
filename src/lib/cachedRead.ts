import { unstable_cache } from 'next/cache';
import { within } from './within';

/**
 * A cached database read that never caches a failure.
 *
 * `read` must let its errors out. While an older value exists Next.js keeps
 * serving it and tries again on the next request; `fallback` answers only when
 * there is nothing cached yet, and is not stored. Catching inside the cached
 * function instead would store the empty answer for the whole TTL: one failed
 * read then reopened every hidden game for 10 minutes (16/12/2026).
 *
 * `timeoutMs` bounds how long a page waits when nothing is cached: after that
 * the fallback is served and the read goes on in the background, filling the
 * cache for the next visitor.
 */
export function cachedRead<A extends (string | number)[], T>(
    label: string,
    read: (...args: A) => Promise<T>,
    fallback: (...args: A) => T,
    keyParts: string[],
    { timeoutMs = 4000, ...options }: { revalidate: number; tags?: string[]; timeoutMs?: number }
): (...args: A) => Promise<T> {
    const cached = unstable_cache(read, keyParts, options);
    return async (...args: A) => {
        try {
            return await within(timeoutMs, cached(...args));
        } catch (error) {
            console.error(`[${label}] database read failed, nothing cached yet`, error);
            return fallback(...args);
        }
    };
}
