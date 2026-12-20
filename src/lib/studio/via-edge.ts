/**
 * G5 · Count one open of `/play/<game>?via=<code>` from the middleware, without
 * slowing or changing the page: the page itself stays the cached (ISR) page, and
 * the count is a background POST to /api/studio/via (`event.waitUntil`).
 *
 * The POST carries an HMAC (AUTH_SECRET) over the code, the path, the time and
 * the visitor's IP, so nobody can post counts directly; the API uses the IP
 * only, hashed and in memory, to ignore floods. Without AUTH_SECRET nothing is
 * counted. Edge-safe (Web Crypto only).
 */
import type { NextFetchEvent, NextRequest } from 'next/server';
import { notAVisit, privacySignal, viaFromUrl } from './via-rules';
import { splitLocalePath } from '@/src/lib/i18n/locale-path';

export const VIA_OPEN_PATH = '/api/studio/via';
export const VIA_SIG_HEADER = 'x-g9k-via-sig';
export const VIA_TS_HEADER = 'x-g9k-via-ts';
export const VIA_IP_HEADER = 'x-g9k-via-ip';
/** A signed open is accepted for this long. */
export const VIA_SIG_TTL_MS = 2 * 60_000;

export function viaSecret(): string | null {
    return process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET || null;
}

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');

/** HMAC-SHA256 of `code|segment|ts|ip`. */
export async function viaSignature(secret: string, code: string, segment: string, ts: string, ip: string): Promise<string> {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    return hex(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${code}|${segment}|${ts}|${ip}`)));
}

export function clientIp(headers: { get(name: string): string | null }): string {
    return (headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || headers.get('x-real-ip') || '';
}

/** Called by the middleware for every page request; does nothing unless it is a studio link opened by a person. */
export function countViaOpen(request: NextRequest, event: NextFetchEvent): void {
    if (request.method !== 'GET') return;
    // /en/play/<game> counts like /play/<game> (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md).
    const target = viaFromUrl(splitLocalePath(request.nextUrl.pathname).path, request.nextUrl.searchParams);
    if (!target) return;
    if (privacySignal(request.headers) || notAVisit(request.headers)) return;
    const secret = viaSecret();
    if (!secret) return;
    const ip = clientIp(request.headers);
    const ts = String(Date.now());
    event.waitUntil(
        viaSignature(secret, target.code, target.segment, ts, ip)
            .then((sig) =>
                fetch(new URL(VIA_OPEN_PATH, request.url), {
                    method: 'POST',
                    headers: { 'content-type': 'application/json', [VIA_SIG_HEADER]: sig, [VIA_TS_HEADER]: ts, [VIA_IP_HEADER]: ip },
                    body: JSON.stringify({ code: target.code, segment: target.segment }),
                    cache: 'no-store',
                }),
            )
            .then(() => undefined, () => undefined),
    );
}
