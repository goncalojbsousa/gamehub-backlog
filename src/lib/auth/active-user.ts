/**
 * A banned account may still read, but never write (owner 20/12/2026, QA report
 * docs/kiem-thu/2026-12-ky-thuat.md, API-9). Every POST, PUT, PATCH and DELETE
 * under src/app/api starts with:
 *
 *     const banned = await refuseBanned();
 *     if (banned) return banned;
 *
 * tests/player/banned-writes.test.ts checks that each write handler does, apart
 * from the few listed there (sign-in, cron, browser reports) that carry no account.
 *
 * Guests (no session) pass: a ban is on an account. The check reads the
 * database, not the session token, so a ban takes effect on the next request.
 */
import type { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { bannedResponse } from './banned';

export { BANNED_ERROR, bannedResponse } from './banned';

/** Is this user id a banned account? Unknown ids are not. */
export async function isBannedUser(userId: string | null | undefined): Promise<boolean> {
    if (!userId) return false;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { isBanned: true } });
    return user?.isBanned === true;
}

/**
 * null when the caller may write (a guest, or an account in good standing);
 * a 403 response when the signed-in account is banned. A failed lookup lets
 * the request through to the route's own checks rather than lock everyone out.
 */
export async function refuseBanned(): Promise<NextResponse | null> {
    try {
        const session = await auth();
        const userId = (session?.user as { id?: string } | undefined)?.id;
        return (await isBannedUser(userId)) ? bannedResponse() : null;
    } catch (error) {
        console.error('[refuseBanned] check failed:', error);
        return null;
    }
}
