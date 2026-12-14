import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { checkRateLimit } from '@/src/utils/rateLimit';
import { ERROR_KEYS } from '@/src/constants/errorCodes';

/**
 * Small shared helpers for the gamification routes.
 *
 * They return a `NextResponse` on failure and `null` on success, so a route
 * reads as: `const denied = await requireApiUser(); if (denied) return denied;`
 * That keeps every route's auth contract identical: a JSON 401 with a stable
 * `code`, never a redirect (these are API calls, not page navigations) and
 * never a stack trace.
 */

export const jsonError = (
    status: number,
    error: string,
    code: (typeof ERROR_KEYS)[keyof typeof ERROR_KEYS]
) => NextResponse.json({ error, code }, { status });

export async function requireApiUser(): Promise<
    { userId: string } | NextResponse
> {
    const userId = await getUserId();
    if (!userId) {
        return jsonError(401, 'Unauthorized', ERROR_KEYS.UNAUTHORIZED);
    }
    return { userId };
}

/** Rate-limit by client IP. Fails open when no IP header is present. */
export async function enforceRateLimit(): Promise<NextResponse | null> {
    const headersList = await headers();
    const clientIp = headersList.get('x-forwarded-for') || 'unknown';
    if (clientIp === 'unknown') return null;
    const allowed = await checkRateLimit(clientIp);
    if (!allowed) {
        return jsonError(429, 'Rate limit exceeded. Try again later.', ERROR_KEYS.GENERIC);
    }
    return null;
}

/** Parse a JSON body, returning null rather than throwing on malformed input. */
export async function readJson(request: Request): Promise<unknown | null> {
    try {
        return await request.json();
    } catch {
        return null;
    }
}
