import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { myGuides } from '@/src/lib/guide-videos/db';
import { isGameSlug } from '@/src/lib/guide-videos/rules';

/** GET /api/guide-videos/mine?game={slug} — the links I sent for this game, waiting ones too, and whether I may send. */
export async function GET(request: Request) {
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const slug = new URL(request.url).searchParams.get('game');
    if (!isGameSlug(slug)) return jsonError(400, 'Invalid game', ERROR_KEYS.VALIDATION);
    try {
        return NextResponse.json(await myGuides(user.userId, slug), { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('my guide videos failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
