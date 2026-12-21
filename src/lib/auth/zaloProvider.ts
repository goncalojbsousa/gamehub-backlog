/**
 * D1 · Zalo sign-in (OAuth v4 with PKCE) for Auth.js.
 *
 * Zalo departs from the OAuth spec in three places, so the provider rewrites
 * its own requests through Auth.js's `customFetch` hook:
 *   · the token request names the app `app_id` (not client_id) and sends the
 *     secret in a `secret_key` header;
 *   · the token answer has no `token_type` and a string `expires_in`, and an
 *     error comes back as HTTP 200 with `error` < 0;
 *   · the profile endpoint wants the token in an `access_token` header.
 * We ask only for id, name and picture — never the phone number — so Zalo
 * accounts have no email.
 *
 * Docs: https://developers.zalo.me/docs/social-api/tham-khao/user-access-token-v4
 */

// Take the symbol from next-auth itself: a second copy of @auth/core in
// node_modules carries a different Symbol("custom-fetch"), and Auth.js would
// then ignore our fetch and send Zalo a plain OAuth request (error=Configuration).
import { createHmac } from 'node:crypto';
import { customFetch } from 'next-auth';
import type { OAuthConfig } from 'next-auth/providers';

export const ZALO_AUTHORIZE_URL = 'https://oauth.zaloapp.com/v4/permission';
export const ZALO_TOKEN_URL = 'https://oauth.zaloapp.com/v4/access_token';
export const ZALO_PROFILE_URL = 'https://graph.zalo.me/v2.0/me?fields=id,name,picture';

export interface ZaloProfile {
    id: string;
    name?: string;
    picture?: { data?: { url?: string } };
    error?: number;
    message?: string;
}

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

/** Rewrite one request to Zalo's dialect; anything else passes through unchanged. */
export function zaloFetch(appId: string, appSecret: string, fetchImpl: typeof fetch = fetch) {
    return async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;

        if (url.startsWith(ZALO_TOKEN_URL)) {
            const sent = new URLSearchParams(typeof init?.body === 'string' ? init.body : init?.body instanceof URLSearchParams ? init.body : undefined);
            const body = new URLSearchParams({
                app_id: appId,
                code: sent.get('code') ?? '',
                grant_type: sent.get('grant_type') ?? 'authorization_code',
                code_verifier: sent.get('code_verifier') ?? '',
            });
            const res = await fetchImpl(ZALO_TOKEN_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded', secret_key: appSecret },
                body,
            });
            const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
            if (!res.ok || typeof data.access_token !== 'string') {
                return json({ error: 'invalid_grant', error_description: String(data.error_name ?? data.message ?? data.error ?? res.status) }, 400);
            }
            return json({
                access_token: data.access_token,
                refresh_token: data.refresh_token,
                expires_in: Number(data.expires_in ?? 3600),
                token_type: 'bearer',
            });
        }

        if (url.startsWith('https://graph.zalo.me/')) {
            const headers = new Headers(init?.headers);
            const token = headers.get('authorization')?.replace(/^bearer\s+/i, '') ?? '';
            // appsecret_proof = HMAC-SHA256(access_token, app secret): Zalo asks for it on Graph
            // calls when the app requires it, and ignores it otherwise.
            const proof = createHmac('sha256', appSecret).update(token).digest('hex');
            const res = await fetchImpl(url, { method: 'GET', headers: { access_token: token, appsecret_proof: proof } });
            const data = (await res.json().catch(() => ({}))) as ZaloProfile;
            if (!res.ok || (typeof data.error === 'number' && data.error !== 0) || !data.id) {
                // Zalo's own code and message only (never the token), so the cause shows in the server log.
                console.error('[auth][zalo] profile request failed', { status: res.status, error: data.error ?? null, message: data.message ?? null, hasId: Boolean(data.id) });
                return json({ error: 'invalid_token', error_description: data.message ?? 'Zalo profile request failed' }, 401);
            }
            return json(data);
        }

        return fetchImpl(input, init);
    };
}

export default function Zalo(options: { clientId: string; clientSecret: string }): OAuthConfig<ZaloProfile> {
    return {
        id: 'zalo',
        name: 'Zalo',
        type: 'oauth',
        clientId: options.clientId,
        clientSecret: options.clientSecret,
        checks: ['pkce', 'state'],
        authorization: { url: ZALO_AUTHORIZE_URL, params: { app_id: options.clientId, scope: '' } },
        token: ZALO_TOKEN_URL,
        userinfo: ZALO_PROFILE_URL,
        client: { token_endpoint_auth_method: 'client_secret_post' },
        profile(profile) {
            // Without Zalo's own id, Auth.js would file the account under a random id and make a
            // new, nameless account on every sign-in (game9k.com, 21/12/2026): refuse instead.
            if (!profile?.id) throw new Error('Zalo profile has no id');
            return { id: profile.id, name: profile.name ?? null, email: null, image: profile.picture?.data?.url ?? null };
        },
        style: { bg: '#0068ff', text: '#fff' },
        [customFetch]: zaloFetch(options.clientId, options.clientSecret),
    } as OAuthConfig<ZaloProfile>;
}
