import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/src/lib/auth/authConfig';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { POINT_ITEMS } from '@/src/lib/plus-points/points';
import { redeemItem } from '@/src/lib/plus-points/server';

const NO_STORE = { 'Cache-Control': 'private, no-store' };
const body = z.object({ id: z.string().max(40).refine((id) => Object.prototype.hasOwnProperty.call(POINT_ITEMS, id)) });

/**
 * POST /api/plus/points/redeem { id }: swap points for one point item, once. The page asks for a second
 * click first (docs/nghiep-vu/163 mục 7.3). Nothing is bought with money here.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;

    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: NO_STORE });

    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'not_point_item' }, { status: 400, headers: NO_STORE });

    try {
        const out = await redeemItem(userId, parsed.data.id);
        if (!out.ok) return NextResponse.json({ error: out.reason }, { status: 409, headers: NO_STORE });
        return NextResponse.json(out.state, { headers: NO_STORE });
    } catch (error) {
        console.error('[plus-points] redeem failed:', error);
        return NextResponse.json({ error: 'points_unavailable' }, { status: 503, headers: NO_STORE });
    }
}
