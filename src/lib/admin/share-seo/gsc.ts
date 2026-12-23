/**
 * Google Search Console, read only (docs/nghiep-vu/96-chia-se-va-seo.md §5): searchanalytics.query with a
 * service account. The key comes from the environment; it is never logged, stored or put in an error.
 */
import { createPrivateKey, createSign, type KeyObject } from 'node:crypto';
import { rate, sumSearch } from './figures';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
/** Rows of one answer: the most Google gives. */
export const PAGE_ROWS = 25_000;
const MAX_PAGES = 4;
/** Words kept for each address and day: "top từ khoá". */
export const TOP_QUERIES = 20;
const MAX_QUERY = 200;

export interface GscConfig {
    email: string;
    key: KeyObject;
    /** "sc-domain:game9k.com" (domain property) or "https://game9k.com/" (address property). */
    site: string;
}

/** What is wrong, in a word safe to log: never the answer of Google or the key. */
export class GscError extends Error {}

type Env = Record<string, string | undefined>;

/** GSC_SERVICE_ACCOUNT_JSON (the key file's content, or that in base64) and GSC_SITE_URL. */
export function gscConfig(env: Env = process.env): GscConfig | 'missing' | 'invalid' {
    const raw = env.GSC_SERVICE_ACCOUNT_JSON?.trim();
    const site = env.GSC_SITE_URL?.trim();
    if (!raw || !site) return 'missing';
    if (!/^(sc-domain:[a-z0-9.-]+|https?:\/\/[a-z0-9.-]+\/)$/i.test(site)) return 'invalid';
    try {
        const json = JSON.parse(raw.startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8')) as { client_email?: unknown; private_key?: unknown };
        if (typeof json.client_email !== 'string' || typeof json.private_key !== 'string') return 'invalid';
        // A key pasted by hand often keeps "\n" as two characters.
        return { email: json.client_email, key: createPrivateKey(json.private_key.replace(/\\n/g, '\n')), site };
    } catch {
        return 'invalid';
    }
}

const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString('base64url');

export function signedJwt({ email, key }: GscConfig, now: number = Date.now()): string {
    const iat = Math.floor(now / 1000);
    const body = `${b64({ alg: 'RS256', typ: 'JWT' })}.${b64({ iss: email, scope: SCOPE, aud: TOKEN_URL, iat, exp: iat + 600 })}`;
    return `${body}.${createSign('RSA-SHA256').update(body).sign(key, 'base64url')}`;
}

async function post(fetchImpl: typeof fetch, step: 'token' | 'query', url: string, init: RequestInit, signal: AbortSignal): Promise<Record<string, unknown>> {
    let res: Response;
    try {
        res = await fetchImpl(url, { ...init, method: 'POST', cache: 'no-store', signal });
    } catch {
        throw new GscError(`${step}_unreachable`);
    }
    if (!res.ok) throw new GscError(`${step}_http_${res.status}`);
    const json: unknown = await res.json().catch(() => null);
    if (!json || typeof json !== 'object') throw new GscError(`${step}_unreadable`);
    return json as Record<string, unknown>;
}

export interface GscRow {
    day: string;
    url: string;
    /** '' is the address's total of the day. */
    query: string;
    slug: string;
    lang: string;
    impressions: number;
    clicks: number;
    ctr: number;
    position: number;
}

/** The article and language of an address Google reports; null for any other page. Anchors and tracking parameters are dropped. */
export function articleOf(page: unknown): { url: string; slug: string; lang: string } | null {
    let path: string;
    try {
        path = new URL(String(page)).pathname;
    } catch {
        return null;
    }
    const m = /^(?:\/([a-z]{2}))?\/news\/([a-z0-9-]{1,120})\/?$/.exec(path);
    return m ? { url: `${m[1] ? `/${m[1]}` : ''}/news/${m[2]}`, slug: m[2], lang: m[1] ?? 'vi' } : null;
}

/**
 * Google's rows (keys: date, page and, for words, query) as ours. "/news/x", "/news/x#tips" and "www." are
 * one address here: counts are added, the position weighted. Malformed rows are left out.
 */
export function parseRows(rows: unknown, withQuery: boolean): GscRow[] {
    const groups = new Map<string, { at: Pick<GscRow, 'day' | 'url' | 'query' | 'slug' | 'lang'>; list: { clicks: number; impressions: number; position: number }[] }>();
    for (const raw of Array.isArray(rows) ? rows : []) {
        const row = raw as { keys?: unknown; clicks?: unknown; impressions?: unknown; position?: unknown } | null;
        const keys = Array.isArray(row?.keys) ? row.keys : [];
        const day = String(keys[0] ?? '');
        const article = articleOf(keys[1]);
        // Postgres takes no NUL in text; the total row's '' must never come from Google.
        const query = withQuery ? [...String(keys[2] ?? '').replace(/\0/g, '').trim()].slice(0, MAX_QUERY).join('') : '';
        const [clicks, impressions, position] = [row?.clicks, row?.impressions, row?.position].map(Number);
        if (!article || !/^\d{4}-\d{2}-\d{2}$/.test(day) || (withQuery && !query)) continue;
        if (![clicks, impressions, position].every((n) => Number.isFinite(n) && n >= 0)) continue;
        const id = `${day} ${article.url} ${query}`;
        const group = groups.get(id) ?? { at: { day, query, ...article }, list: [] };
        group.list.push({ clicks: Math.round(clicks), impressions: Math.round(impressions), position });
        groups.set(id, group);
    }
    return [...groups.values()].map(({ at, list }) => {
        const sum = sumSearch(list);
        return { ...at, clicks: sum.clicks, impressions: sum.impressions, ctr: rate(sum.clicks, sum.impressions) ?? 0, position: sum.position ?? 0 };
    });
}

/** The words that brought most to each address each day. */
export function topQueries(rows: GscRow[], count: number = TOP_QUERIES): GscRow[] {
    const by = new Map<string, GscRow[]>();
    for (const r of rows) by.set(`${r.day} ${r.url}`, [...(by.get(`${r.day} ${r.url}`) ?? []), r]);
    return [...by.values()].flatMap((list) => list.sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions || a.query.localeCompare(b.query)).slice(0, count));
}

/** Every article's days from `start` to `end`: its totals and its top words. Only final numbers (Google needs 2–3 days). */
export async function fetchSearchDays(config: GscConfig, start: string, end: string, signal: AbortSignal, fetchImpl: typeof fetch = fetch): Promise<GscRow[]> {
    const token = await post(fetchImpl, 'token', TOKEN_URL, { body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: signedJwt(config) }) }, signal);
    if (typeof token.access_token !== 'string') throw new GscError('token_unreadable');
    const url = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(config.site)}/searchAnalytics/query`;
    const headers = { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' };

    const read = async (dimensions: string[]): Promise<unknown[]> => {
        const all: unknown[] = [];
        for (let page = 0; page < MAX_PAGES; page++) {
            const body = JSON.stringify({
                startDate: start,
                endDate: end,
                dimensions,
                type: 'web',
                dataState: 'final',
                dimensionFilterGroups: [{ filters: [{ dimension: 'page', operator: 'contains', expression: '/news/' }] }],
                rowLimit: PAGE_ROWS,
                startRow: page * PAGE_ROWS,
            });
            // No rows at all: Google leaves the field out.
            const { rows } = await post(fetchImpl, 'query', url, { headers, body }, signal);
            if (!Array.isArray(rows)) break;
            all.push(...rows);
            if (rows.length < PAGE_ROWS) break;
        }
        return all;
    };
    const totals = parseRows(await read(['date', 'page']), false);
    const words = parseRows(await read(['date', 'page', 'query']), true);
    return [...totals, ...topQueries(words)];
}
