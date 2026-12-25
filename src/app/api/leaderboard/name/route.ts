import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { myNameStatus, setShowName } from '@/src/lib/leaderboard/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

const body = z.object({ show: z.boolean() });

/** POST /api/leaderboard/name { show } — "Hiện tên tôi trên bảng" on or off (signed in only). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'bad_request' }, { status: 400 });
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'sign_in' }, { status: 401 });
    await setShowName(userId, parsed.data.show);
    const status = await myNameStatus(await ensurePrimaryPlayer(userId));
    return NextResponse.json({ nameStatus: status }, { headers: { 'Cache-Control': 'private, no-store' } });
}
