/**
 * How many mails a form lets through: per address, and in all so that nobody can use up the mail quota.
 * Kept in this server instance's memory only, as src/lib/ai/limit.ts does; no address is stored.
 */
export const PER_ADDRESS = 5;
export const PER_INSTANCE = 40;
const WINDOW_MS = 60 * 60_000;
const seen = new Map<string, { n: number; since: number }>();

function take(key: string, max: number, now: number): boolean {
    const entry = seen.get(key);
    if (!entry || now - entry.since > WINDOW_MS) {
        seen.set(key, { n: 1, since: now });
        return true;
    }
    if (entry.n >= max) return false;
    entry.n += 1;
    return true;
}

/** `form` keeps the count of one form apart from the others. */
export function allowMail(form: string, request: Request, now: number = Date.now()): boolean {
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
    if (seen.size > 5000) for (const [key, e] of seen) if (now - e.since > WINDOW_MS) seen.delete(key);
    return take(`${form}:ip:${ip}`, PER_ADDRESS, now) && take(`${form}:all`, PER_INSTANCE, now);
}

/** Tests only. */
export const resetMailLimit = (): void => seen.clear();
