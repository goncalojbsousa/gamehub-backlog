import { NextResponse } from 'next/server';
import { playerError, resolveWriter } from '@/src/lib/player/server';
import { passportAccess, yearPassport } from '@/src/lib/year-passport/server';
import { passportOpen, type MyPassport } from '@/src/lib/year-passport/window';

/** GET /api/player/passport/{year} — the holder's own passport (doc 136). Guests have one too. */
export async function GET(request: Request, { params }: { params: Promise<{ year: string }> }) {
    const year = Number((await params).year);
    if (!passportOpen(year)) return playerError(404, 'passport.closed', 'This passport is not open');
    const writer = await resolveWriter(request, request.headers.get('x-player-id'));
    if (writer instanceof NextResponse) return writer;
    const [passport, access] = await Promise.all([yearPassport(writer.playerId, year), passportAccess(writer.playerId)]);
    return NextResponse.json({ passport, ...access } satisfies MyPassport, { headers: { 'Cache-Control': 'private, no-store' } });
}
