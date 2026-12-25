/**
 * OAuth 2.1 for the connector (docs/nghiep-vu/138): one public client (Claude),
 * PKCE S256, one redirect address. Codes, tokens and `state` are never logged.
 */
import { NextResponse } from 'next/server';
import { CLIENT_ID, ISSUER, REDIRECT_URI, RESOURCE } from './config';
import { PENDING_COOKIE, pendingCookie, sealPending } from './pending';
import { SCOPES, isScope } from './rules';
import { connectorReady, redeemCode, refreshTokens, revokeByToken, type Tokens } from './store';

const NO_STORE = { 'Cache-Control': 'no-store', Pragma: 'no-cache' };
/** Far above a real request. */
const MAX_BODY = 16_384;
const MAX_STATE = 2000;
const CHALLENGE = /^[A-Za-z0-9_-]{43}$/;
const VERIFIER = /^[A-Za-z0-9._~-]{43,128}$/;

const oauthError = (status: number, error: string, description: string, headers: Record<string, string> = {}) =>
    NextResponse.json({ error, error_description: description }, { status, headers: { ...NO_STORE, ...headers } });
const paused = () => oauthError(503, 'temporarily_unavailable', 'The Game9K connector is paused.', { 'Retry-After': '3600' });

/** RFC 8707, in the canonical form: scheme and host in any case, no trailing slash. */
export function isOurResource(value: string): boolean {
    try {
        const url = new URL(value);
        return !url.search && !url.hash && `${url.origin}${url.pathname.replace(/\/$/, '')}` === RESOURCE;
    } catch {
        return false;
    }
}

/** Back to Claude, with a code or an error. `iss` is RFC 9207. */
export function callbackUrl(params: Record<string, string | null>): string {
    const url = new URL(REDIRECT_URI);
    for (const [k, v] of Object.entries({ ...params, iss: ISSUER })) if (v !== null) url.searchParams.set(k, v);
    return url.href;
}

/**
 * GET /api/oauth/authorize: checks what Claude asks, keeps it in a signed cookie and opens the consent page.
 * An unknown client or redirect address is never sent anywhere: the page says to start again from Claude.
 */
export function authorize(request: Request): NextResponse {
    const q = new URL(request.url).searchParams;
    // Relative: the player stays on the host they came to.
    const page = () => new NextResponse(null, { status: 303, headers: { ...NO_STORE, Location: '/oauth/authorize' } });
    if (q.get('client_id') !== CLIENT_ID || q.get('redirect_uri') !== REDIRECT_URI) {
        const res = page();
        res.cookies.set(PENDING_COOKIE, '', { ...pendingCookie(request.headers), maxAge: 0 });
        return res;
    }
    const given = q.get('state');
    const state = given !== null && given.length <= MAX_STATE ? given : null;
    const back = (error: string, error_description: string) =>
        new NextResponse(null, { status: 303, headers: { ...NO_STORE, Location: callbackUrl({ error, error_description, state }) } });

    if (given !== state) return back('invalid_request', 'state is too long');
    if (q.get('response_type') !== 'code') return back('unsupported_response_type', 'Only response_type=code');
    const challenge = q.get('code_challenge') ?? '';
    if (q.get('code_challenge_method') !== 'S256' || !CHALLENGE.test(challenge)) return back('invalid_request', 'PKCE with S256 is required');
    if (!q.getAll('resource').every(isOurResource)) return back('invalid_target', 'Unknown resource');
    const asked = (q.get('scope') ?? '').split(' ').filter(Boolean);
    const scopes = asked.length ? SCOPES.filter((s) => asked.includes(s)) : [...SCOPES];
    if (!scopes.length) return back('invalid_scope', 'Unknown scope');

    const cookie = sealPending({ state, challenge, scopes });
    if (!cookie) return back('server_error', 'Not available');
    const res = page();
    res.cookies.set(PENDING_COOKIE, cookie, pendingCookie(request.headers));
    return res;
}

/** A form body, or null when it is not one or too long. A repeated field is refused (RFC 6749 §3.2). */
async function form(request: Request): Promise<URLSearchParams | null> {
    if (!/^application\/x-www-form-urlencoded\b/i.test(request.headers.get('content-type') ?? '')) return null;
    const text = await request.text();
    if (text.length > MAX_BODY) return null;
    const body = new URLSearchParams(text);
    const keys = [...body.keys()].filter((k) => k !== 'resource');
    return new Set(keys).size === keys.length ? body : null;
}

/** Answers 503 when the database fails: an error never lets anyone through, nor makes Claude drop a good connection. */
async function guarded(what: string, job: () => Promise<NextResponse>): Promise<NextResponse> {
    try {
        return (await connectorReady()) ? await job() : paused();
    } catch (error) {
        // The class of the error only: a message could quote the query.
        console.error(`[connector] ${what} failed`, error instanceof Error ? error.name : 'unknown');
        return oauthError(503, 'temporarily_unavailable', 'Try again later.', { 'Retry-After': '60' });
    }
}

/** POST /api/oauth/token */
export async function token(request: Request): Promise<NextResponse> {
    const body = await form(request);
    if (!body) return oauthError(400, 'invalid_request', 'Send a form');
    if (body.get('client_id') !== CLIENT_ID) return oauthError(401, 'invalid_client', 'Unknown client');
    if (!body.getAll('resource').every(isOurResource)) return oauthError(400, 'invalid_target', 'Unknown resource');
    const answer = (t: Tokens) =>
        NextResponse.json({ access_token: t.access, token_type: 'Bearer', expires_in: 3600, refresh_token: t.refresh, scope: t.scopes.join(' ') }, { headers: NO_STORE });
    const refused = () => oauthError(400, 'invalid_grant', 'Connect again from Claude.');

    if (body.get('grant_type') === 'authorization_code') {
        const code = body.get('code'), redirectUri = body.get('redirect_uri'), verifier = body.get('code_verifier');
        if (!code || !redirectUri || !verifier) return oauthError(400, 'invalid_request', 'code, redirect_uri and code_verifier are required');
        return guarded('code', async () => {
            // A verifier that cannot be right still uses the code up: it gets one try.
            const t = await redeemCode({ clientId: CLIENT_ID, code, redirectUri, verifier: VERIFIER.test(verifier) ? verifier : '' });
            return t ? answer(t) : refused();
        });
    }
    if (body.get('grant_type') === 'refresh_token') {
        const old = body.get('refresh_token');
        if (!old) return oauthError(400, 'invalid_request', 'refresh_token is required');
        return guarded('refresh', async () => {
            const t = await refreshTokens(CLIENT_ID, old);
            return t === 'off' ? paused() : t === 'invalid' ? refused() : answer(t);
        });
    }
    return oauthError(400, 'unsupported_grant_type', 'authorization_code or refresh_token');
}

/** POST /api/oauth/revoke (RFC 7009): 200 for a token we never had, too. */
export async function revoke(request: Request): Promise<NextResponse> {
    const body = await form(request);
    const value = body?.get('token');
    if (!value) return oauthError(400, 'invalid_request', 'token is required');
    return guarded('revoke', async () => {
        await revokeByToken(value);
        return new NextResponse(null, { status: 200, headers: NO_STORE });
    });
}

/**
 * POST /api/oauth/register (RFC 7591). Claude registers itself when a server does not
 * take client id documents, and claude.ai's document address is not published. So the
 * endpoint exists but stores nothing: whoever asks with Claude's own redirect address
 * gets the one fixed client, anything else is refused.
 */
export async function register(request: Request): Promise<NextResponse> {
    const text = await request.text();
    let body: { redirect_uris?: unknown } | null = null;
    try {
        if (text.length <= MAX_BODY) body = JSON.parse(text);
    } catch {
        // Refused just below.
    }
    const uris = body?.redirect_uris;
    if (!Array.isArray(uris) || !uris.length || !uris.every((u) => u === REDIRECT_URI)) {
        return oauthError(400, 'invalid_redirect_uri', 'Only Claude can connect to Game9K.');
    }
    return NextResponse.json(
        {
            client_id: CLIENT_ID,
            client_name: 'Claude',
            redirect_uris: [REDIRECT_URI],
            token_endpoint_auth_method: 'none',
            grant_types: ['authorization_code', 'refresh_token'],
            response_types: ['code'],
            scope: SCOPES.filter(isScope).join(' '),
        },
        { status: 201, headers: NO_STORE },
    );
}
