import { NextResponse } from 'next/server';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { optionalWriter, playerError } from '@/src/lib/player/server';
import { readShare, recordVisit } from '@/src/lib/share/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/share/{code}/visit — the landing page /s/{code} calls this once
 * the device has its player. Counts the open and, for a brand-new guest,
 * records who invited them (first touch). Returns the link for the redirect.
 */
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { code } = await params;
    if (!SHARE_CODE_RE.test(code)) return playerError(404, 'share.not_found', 'Unknown link');
    try {
        const writer = await optionalWriter(request);
        const outcome = await recordVisit(writer?.playerId ?? null, code);
        if (!outcome) return playerError(404, 'share.not_found', 'Unknown link');
        const link = await readShare(code);
        return NextResponse.json({ outcome, link }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('share visit failed', error);
        return playerError(500, 'share.error', 'Internal Server Error');
    }
}
