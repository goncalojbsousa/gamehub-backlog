import { NextResponse } from 'next/server';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { acceptChallenge } from '@/src/lib/share/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/challenge/{code}/accept — "Nhận thách đấu" (C2). Idempotent. */
export async function POST(request: Request, { params }: { params: Promise<{ code: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { code } = await params;
    if (!SHARE_CODE_RE.test(code)) return playerError(404, 'challenge.not_found', 'Unknown challenge');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    const outcome = await acceptChallenge(code, writer.playerId);
    if (outcome === 'not_found') return playerError(404, 'challenge.not_found', 'Unknown challenge');
    if (outcome === 'expired') return playerError(410, 'challenge.expired', 'Challenge expired');
    return NextResponse.json({ accepted: outcome === 'ok', own: outcome === 'own' });
}
