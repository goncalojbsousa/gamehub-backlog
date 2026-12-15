import { NextResponse } from 'next/server';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { optionalWriter, playerError } from '@/src/lib/player/server';
import { readAttempt, readShare } from '@/src/lib/share/server';

/** GET /api/challenge/{code} — the challenge and, with credentials, the viewer's attempt (C2). */
export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
    const { code } = await params;
    if (!SHARE_CODE_RE.test(code)) return playerError(404, 'challenge.not_found', 'Unknown challenge');
    const link = await readShare(code);
    if (!link || link.kind !== 'CHALLENGE') return playerError(404, 'challenge.not_found', 'Unknown challenge');
    const writer = await optionalWriter(request);
    const attempt = writer ? await readAttempt(code, writer.playerId) : null;
    return NextResponse.json({ link, attempt }, { headers: { 'Cache-Control': 'private, no-store' } });
}
