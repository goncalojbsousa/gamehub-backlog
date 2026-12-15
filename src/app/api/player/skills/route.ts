import { NextResponse } from 'next/server';
import { resolveWriter } from '@/src/lib/player/server';
import { skillReport } from '@/src/lib/player/skills';

/**
 * GET /api/player/skills — B2.
 *
 * The last 12 weeks of the six skill scores (nightly job), the weakest skill
 * and 3 unplayed games for it. Owner only: a guest by its device secret, an
 * account by its session; no one else can read a profile.
 */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const report = await skillReport(writer);
    return NextResponse.json(report, { headers: { 'Cache-Control': 'private, no-store' } });
}
