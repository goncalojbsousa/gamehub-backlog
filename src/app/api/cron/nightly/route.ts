import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { prisma } from '@/src/lib/prisma';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/nightly — Vercel Cron, 19:00 UTC = 02:00 Vietnam time.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET`. Without CRON_SECRET set
 * the route refuses every call, so it is never open by accident. The work runs
 * in app_private.nightly: skill scores (B2), quality Q (A2/E3) and, on
 * Mondays, cleanup of idle guests.
 */
export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET;
    if (!secret || !authorized(request.headers.get('authorization'), `Bearer ${secret}`)) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const started = Date.now();
    try {
        const rows = await prisma.$queryRaw<{ result: string }[]>`
            SELECT app_private.nightly(now())::text AS result`;
        const result = JSON.parse(rows[0].result) as Record<string, unknown>;
        console.info('[cron/nightly]', { ...result, ms: Date.now() - started });
        return NextResponse.json({ ok: true, ...result, ms: Date.now() - started });
    } catch (error) {
        console.error('[cron/nightly] failed', error);
        return NextResponse.json({ ok: false, error: 'nightly_failed' }, { status: 500 });
    }
}

function authorized(given: string | null, expected: string): boolean {
    if (!given) return false;
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
