import { unstable_cache } from 'next/cache';

/**
 * A cached database read that never caches a failure.
 *
 * `read` must let its errors out. While an older value exists Next.js keeps
 * serving it and tries again on the next request; `fallback` answers only when
 * there is nothing cached yet, and is not stored. Catching inside the cached
 * function instead would store the empty answer for the whole TTL: one failed
 * read then reopened every hidden game for 10 minutes (16/12/2026).
 */
export function cachedRead<A extends (string | number)[], T>(
    label: string,
    read: (...args: A) => Promise<T>,
    fallback: (...args: A) => T,
    keyParts: string[],
    options: { revalidate: number; tags?: string[] }
): (...args: A) => Promise<T> {
    const cached = unstable_cache(read, keyParts, options);
    return async (...args: A) => {
        try {
            return await cached(...args);
        } catch (error) {
            console.error(`[${label}] database read failed, nothing cached yet`, error);
            return fallback(...args);
        }
    };
}
