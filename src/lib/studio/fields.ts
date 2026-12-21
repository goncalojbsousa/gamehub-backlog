/** Field checks shared by the studio forms and the copyright form. Client-safe. */
import '@/src/lib/zod-jitless';
import { z } from 'zod';

/** One line of text, inner spaces tidied. */
export const text = (min: number, max: number) =>
    z
        .string()
        .transform((v) => v.replace(/\s+/g, ' ').trim())
        .pipe(z.string().min(min).max(max));

/** Several lines. */
export const paragraph = (min: number, max: number) => z.string().trim().min(min).max(max);

/** An https address with a host and no credentials. */
export function isHttpsUrl(v: string): boolean {
    try {
        const u = new URL(v);
        return u.protocol === 'https:' && !!u.hostname && !u.username && !u.password;
    } catch {
        return false;
    }
}

export const httpsUrl = z.string().trim().max(500).refine(isHttpsUrl, 'https only');
/** Left empty, or an https address. */
export const optionalUrl = z.string().trim().max(500).refine((v) => v === '' || isHttpsUrl(v), 'https only').default('');

// Game9K's own hosts live in a module without zod, so the player page (sandbox.ts) stays light.
export { GAME9K_HOSTS, isGame9kHost, isGame9kUrl } from './hosts';
