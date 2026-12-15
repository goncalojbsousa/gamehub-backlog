import { NextResponse } from 'next/server';
import { gameLookup } from '@/src/lib/catalog/studio';
import { resolveWriter } from '@/src/lib/player/server';
import { myChallenges } from '@/src/lib/share/server';

/** GET /api/challenge/mine — challenges this player sent and accepted (C2 history). */
export async function GET(request: Request) {
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    const data = await myChallenges(writer.playerId);
    const games = await gameLookup();
    const title = (slug: string) => games.getAny(slug)?.title ?? slug;
    return NextResponse.json(
        {
            sent: data.sent.map((c) => ({ ...c, title: title(c.gameSlug) })),
            taken: data.taken.map((c) => ({ ...c, title: title(c.gameSlug) })),
            account: writer.kind === 'account',
        },
        { headers: { 'Cache-Control': 'private, no-store' } }
    );
}
