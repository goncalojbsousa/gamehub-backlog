/**
 * Kiểm link game hằng đêm — the parts with no database: which games to check
 * tonight, and what one light request says about an embed address.
 * docs/nghiep-vu/33-kiem-link-game.md. The decisions that change a shelf
 * (two dead checks in a row, the 2% cap) live in SQL: app_private.game_link_record.
 */

export type LinkResult = 'OK' | 'UNCLEAR' | 'DEAD';

export interface LinkCheck {
    slug: string;
    url: string;
    result: LinkResult;
    /** Final HTTP status, absent on a network error. */
    status?: number;
    /** Short network error name (timeout, dns, refused, …). */
    error?: string;
    ms: number;
}

/** Generic, no personal data; the site's public address so a publisher can tell who knocks. */
export const LINK_CHECK_USER_AGENT = 'Mozilla/5.0 (compatible; Game9K-LinkCheck/1.0; +https://game9k.com)';
export const LINK_TIMEOUT_MS = 6_000;

/** 2xx and 3xx: alive. 404 and 410: gone. Everything else (403, 405, 429, 5xx…): not known. */
export function classifyStatus(status: number): LinkResult {
    if (status >= 200 && status < 400) return 'OK';
    if (status === 404 || status === 410) return 'DEAD';
    return 'UNCLEAR';
}

/**
 * A fetch failure. DNS that does not resolve, a refused connection and a timeout
 * count as dead (the SQL needs two in a row anyway); a reset, a TLS problem or a
 * temporary DNS answer are not known.
 */
export function classifyError(error: unknown): { result: LinkResult; error: string } {
    const e = error as { name?: string; code?: string; cause?: { code?: string; name?: string } } | null;
    const name = e?.name ?? '';
    const code = e?.cause?.code ?? e?.code ?? e?.cause?.name ?? '';
    if (name === 'TimeoutError' || name === 'AbortError' || code === 'UND_ERR_CONNECT_TIMEOUT' || code === 'ETIMEDOUT') return { result: 'DEAD', error: 'timeout' };
    if (code === 'ENOTFOUND') return { result: 'DEAD', error: 'dns' };
    if (code === 'ECONNREFUSED') return { result: 'DEAD', error: 'refused' };
    return { result: 'UNCLEAR', error: (code || name || 'network').slice(0, 40) };
}

/**
 * The address to knock on. GamePix answers 200 with the same player page for any
 * name, so its catalogue API is asked instead (404 = withdrawn), as
 * tools/catalog/check-live.mjs does. Own games (relative /g/… paths) need no network: null.
 */
export function probeUrl(url: string): string | null {
    let u: URL;
    try {
        u = new URL(url);
    } catch {
        return null;
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
    if (u.host === 'play.gamepix.com') {
        const name = u.pathname.split('/')[1];
        return name ? `https://api.gamepix.com/v3/games/ns/${encodeURIComponent(name)}` : null;
    }
    return u.href;
}

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

/**
 * HEAD first; anything but a clear "alive" is asked again with GET, because
 * several publishers refuse HEAD (403/405) or answer it wrongly. The GET body is
 * never read. A DNS failure is not retried: GET would fail the same way.
 */
export async function checkLink(slug: string, url: string, fetchImpl: Fetch = fetch, timeoutMs = LINK_TIMEOUT_MS, now: () => number = Date.now): Promise<LinkCheck> {
    const target = probeUrl(url) ?? url;
    // One catalogue API answers for most of the shelf: when it cannot be reached
    // that says nothing about the game, so only its 404/410 count as dead.
    const viaApi = target !== url && new URL(target).host === 'api.gamepix.com';
    const r = await knock(slug, url, target, fetchImpl, timeoutMs, now);
    return viaApi && r.status === undefined && r.result === 'DEAD' ? { ...r, result: 'UNCLEAR', error: `api ${r.error}`.slice(0, 40) } : r;
}

async function knock(slug: string, url: string, target: string, fetchImpl: Fetch, timeoutMs: number, now: () => number): Promise<LinkCheck> {
    const started = now();
    const init = (method: string): RequestInit => ({
        method,
        redirect: 'follow',
        cache: 'no-store',
        signal: AbortSignal.timeout(timeoutMs),
        headers: { 'user-agent': LINK_CHECK_USER_AGENT, accept: 'text/html,application/json;q=0.9,*/*;q=0.8' },
    });
    const done = (r: Omit<LinkCheck, 'slug' | 'url' | 'ms'>): LinkCheck => ({ slug, url, ...r, ms: Math.max(0, Math.round(now() - started)) });

    try {
        const head = await fetchImpl(target, init('HEAD'));
        if (classifyStatus(head.status) === 'OK') return done({ result: 'OK', status: head.status });
    } catch (error) {
        const why = classifyError(error);
        if (why.error === 'dns' || why.error === 'refused') return done(why);
    }
    try {
        const get = await fetchImpl(target, init('GET'));
        void get.body?.cancel().catch(() => undefined);
        return done({ result: classifyStatus(get.status), status: get.status });
    } catch (error) {
        return done(classifyError(error));
    }
}

export interface HealthRow {
    gameSlug: string;
    lastCheckedAt: Date | null;
    consecutiveFailures: number;
    demotedAt: Date | null;
}

export interface Candidate {
    id: string;
    url: string;
}

/** A game on a featured shelf or among the most played is checked every few days; the rest weekly. */
export const PRIORITY_DAYS = 3;
export const NORMAL_DAYS = 7;
const DAY_MS = 86_400_000;
/** The cron runs at the same hour each night: a little slack so "every day" means every night. */
const SLACK_MS = 3 * 3_600_000;

/** Games to check per night: the whole catalogue in about a week, plus room for suspects. */
export function batchSize(total: number): number {
    return Math.min(450, Math.max(60, Math.ceil(total / 6)));
}

/**
 * Tonight's batch. Suspects (one dead check so far) and demoted games first,
 * so a dead game is confirmed and a revived one returns the next night; then
 * games never checked, then the most overdue. Priority games win ties.
 */
export function pickBatch(candidates: Candidate[], health: Map<string, HealthRow>, priority: Set<string>, now: Date, size = batchSize(candidates.length)): Candidate[] {
    const t = now.getTime();
    const ranked: { c: Candidate; tier: number; due: number; prio: number }[] = [];
    for (const c of candidates) {
        if (!probeUrl(c.url)) continue;
        const h = health.get(c.id);
        const prio = priority.has(c.id) ? 0 : 1;
        if (!h || !h.lastCheckedAt) {
            ranked.push({ c, tier: 1, due: 0, prio });
            continue;
        }
        const suspect = h.demotedAt !== null || h.consecutiveFailures > 0;
        const days = suspect ? 1 : prio === 0 ? PRIORITY_DAYS : NORMAL_DAYS;
        const due = h.lastCheckedAt.getTime() + days * DAY_MS - SLACK_MS;
        if (due > t) continue;
        ranked.push({ c, tier: suspect ? 0 : 2, due, prio });
    }
    ranked.sort((a, b) => a.tier - b.tier || a.prio - b.prio || a.due - b.due || a.c.id.localeCompare(b.c.id));
    return ranked.slice(0, size).map((r) => r.c);
}

/**
 * Runs the checks with a few at a time and stops starting new ones once the
 * time left could not fit one more (HEAD + GET). Unchecked games stay due and
 * lead the next night.
 */
export async function runChecks(batch: Candidate[], deadline: number, check: (c: Candidate) => Promise<LinkCheck>, parallel = 12, perCheckMs = 2 * LINK_TIMEOUT_MS + 500, now: () => number = Date.now): Promise<LinkCheck[]> {
    const out: LinkCheck[] = [];
    let next = 0;
    async function worker() {
        while (next < batch.length && now() + perCheckMs < deadline) {
            const c = batch[next++];
            out.push(await check(c));
        }
    }
    await Promise.all(Array.from({ length: Math.min(parallel, batch.length) }, worker));
    return out;
}
