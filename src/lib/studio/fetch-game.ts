/**
 * Server only: downloads a game's page for `scanGame`. The address comes from a
 * visitor, so it may never reach anything but the public internet: https on the
 * usual port, every redirect checked again, and the address the socket connects
 * to is itself checked (a name cannot resolve to one address for the check and
 * another for the connection).
 */
import { lookup as dnsLookup, type LookupAddress } from 'node:dns';
import { request } from 'node:https';
import { BlockList, isIP, type LookupFunction } from 'node:net';
import { isGame9kHost } from './fields';
import { ownScripts, scanGame, type ScanReport } from './scan';

const MAX_REDIRECTS = 3;
const MAX_PAGE = 1_000_000;
const MAX_SCRIPT = 3_000_000;
const TIMEOUT_MS = 8_000;

const closed = new BlockList();
for (const [net, bits] of [['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8], ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24], ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24], ['224.0.0.0', 3]] as const) closed.addSubnet(net, bits, 'ipv4');

/** A public address. IPv6 is limited to global unicast, minus the ranges that wrap an IPv4 one. */
export function isPublicIp(ip: string): boolean {
    if (isIP(ip) === 4) return !closed.check(ip, 'ipv4');
    if (isIP(ip) !== 6) return false;
    const v = ip.toLowerCase();
    return /^[23][0-9a-f]{3}:/.test(v) && !v.startsWith('2002:') && !/^2001:(?:0{0,4}:|db8:)/.test(v);
}

/** The address if it may be fetched, else null. */
export function fetchableUrl(input: string): URL | null {
    try {
        const url = new URL(input);
        if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
        const host = url.hostname.replace(/^\[|\]$/g, '');
        if (isIP(host)) return isPublicIp(host) ? url : null;
        return host.includes('.') ? url : null;
    } catch {
        return null;
    }
}

const publicLookup: LookupFunction = (hostname, options, callback) => {
    dnsLookup(hostname, { ...options, all: true }, (err, found) => {
        const list = (found ?? []) as LookupAddress[];
        if (err) return callback(err, '', 4);
        if (!list.length || !list.every((a) => isPublicIp(a.address))) return callback(Object.assign(new Error('address not allowed'), { code: 'EBLOCKED' }), '', 4);
        if (options.all) return callback(null, list as never);
        callback(null, list[0].address, list[0].family);
    });
};

interface Got {
    url: string;
    status: number;
    headers: Record<string, string | string[] | undefined>;
    body: string;
}

function once(url: URL, max: number, signal: AbortSignal): Promise<Got> {
    return new Promise((resolve, reject) => {
        const req = request(url, { lookup: publicLookup, signal, headers: { accept: 'text/html,*/*', 'accept-encoding': 'identity', 'user-agent': 'Mozilla/5.0 (Game9K game check)' } }, (res) => {
            const parts: Buffer[] = [];
            let size = 0;
            const done = () => resolve({ url: url.href, status: res.statusCode ?? 0, headers: res.headers, body: Buffer.concat(parts).toString('utf8') });
            res.on('data', (chunk: Buffer) => {
                parts.push(chunk);
                size += chunk.length;
                if (size >= max) {
                    done();
                    res.destroy();
                }
            });
            res.on('end', done);
            res.on('error', reject);
        });
        req.on('error', reject);
        req.end();
    });
}

/** A redirect led to Game9K itself: the frame would end up on our own origin. */
export class OwnDomainRedirect extends Error {
    constructor() {
        super('redirects to Game9K');
    }
}

/**
 * `own`: hosts that count as Game9K besides the built-in list (the site's own host). Every hop is
 * checked, not only the address typed: a page elsewhere that answers 302 to game9k.com is refused.
 */
async function get(input: string, max: number, signal: AbortSignal, own: readonly string[] = []): Promise<Got | null> {
    let url = fetchableUrl(input);
    for (let hop = 0; url && hop <= MAX_REDIRECTS; hop++) {
        if (isGame9kHost(url.hostname, own)) throw new OwnDomainRedirect();
        const res = await once(url, max, signal);
        const next = res.status >= 300 && res.status < 400 ? res.headers.location : undefined;
        if (typeof next !== 'string') return res;
        url = fetchableUrl(new URL(next, url).href);
    }
    return null;
}

const one = (v: string | string[] | undefined): string | null => (Array.isArray(v) ? v.join(', ') : v ?? null);

const NOTHING = { status: 0, isHtml: false, xFrameOptions: null, csp: null, html: '', scripts: [] };

/**
 * The report for a game's address. A page that cannot be read gives `open: 'fail'`, never an error.
 * A page that redirects to Game9K itself also gives `ownDomain: true`: the submission refuses it.
 */
export async function checkGame(playUrl: string, title = '', own: readonly string[] = []): Promise<ScanReport> {
    const signal = AbortSignal.timeout(TIMEOUT_MS);
    let page: Got | null;
    try {
        page = await get(playUrl, MAX_PAGE, signal, own);
    } catch (e) {
        if (e instanceof OwnDomainRedirect) return { ...scanGame(NOTHING), ownDomain: true };
        page = null;
    }
    if (!page) return scanGame(NOTHING);
    const scripts = await Promise.all(ownScripts(page.body, page.url).map((s) => get(s, MAX_SCRIPT, signal).then((r) => (r?.status === 200 ? r.body : ''), () => '')));
    return scanGame({
        status: page.status,
        isHtml: /html/i.test(one(page.headers['content-type']) ?? ''),
        xFrameOptions: one(page.headers['x-frame-options']),
        csp: one(page.headers['content-security-policy']),
        html: page.body,
        scripts,
        title,
    });
}
