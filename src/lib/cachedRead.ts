import { unstable_cache } from 'next/cache';
import { within } from './within';

/**
 * How long one server instance keeps an answer in its own memory, at most.
 * 20/12/2026: the data cache alone let the same small curation lists be read
 * ~900 000 times in a week (pg_stat_statements), which spent the Supabase
 * egress quota. With this layer each instance asks at most once per key in
 * this window, whatever the data cache does. An admin edit (revalidateTag)
 * reaches every instance within this time.
 */
export const MEMO_MAX_S = 120;

interface Memo<T> {
    at: number;
    value?: T;
    pending?: Promise<T>;
}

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
 *
 * In front of the data cache sits a small in-memory memo per server instance
 * (see MEMO_MAX_S): concurrent callers share one read, and a fresh answer is
 * reused without a round trip. A failed read is never memoised.
 */
export function cachedRead<A extends (string | number)[], T>(
    label: string,
    read: (...args: A) => Promise<T>,
    fallback: (...args: A) => T,
    keyParts: string[],
    { timeoutMs = 4000, ...options }: { revalidate: number; tags?: string[]; timeoutMs?: number }
): (...args: A) => Promise<T> {
    const cached = unstable_cache(read, keyParts, options);
    const memoMs = Math.min(options.revalidate, MEMO_MAX_S) * 1000;
    const memo = new Map<string, Memo<T>>();

    const load = (key: string, args: A): Promise<T> => {
        const entry = memo.get(key) ?? { at: 0 };
        if (entry.pending) return entry.pending;
        const pending = cached(...args).then(
            (value) => {
                memo.set(key, { at: Date.now(), value });
                return value;
            },
            (error) => {
                // Keep the last good value; the next caller tries again.
                memo.set(key, { at: entry.at, value: entry.value });
                throw error;
            }
        );
        memo.set(key, { ...entry, pending });
        return pending;
    };

    return async (...args: A) => {
        const key = JSON.stringify(args);
        const entry = memo.get(key);
        if (entry && 'value' in entry && entry.value !== undefined) {
            if (Date.now() - entry.at < memoMs) return entry.value;
            // Stale: answer at once with the last value, refresh behind it.
            load(key, args).catch((error) => console.error(`[${label}] database read failed, serving the last value`, error));
            return entry.value;
        }
        try {
            return await within(timeoutMs, load(key, args));
        } catch (error) {
            console.error(`[${label}] database read failed, nothing cached yet`, error);
            return fallback(...args);
        }
    };
}
