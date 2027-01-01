import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { readPoints } from '@/src/lib/plus-points/server';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** GET /api/plus/points: the signed-in person's effort points and what they have swapped (docs/nghiep-vu/163). */
export async function GET() {
    const banned = await refuseBanned();
    if (banned) return banned;

    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401, headers: NO_STORE });

    try {
        return NextResponse.json(await readPoints(userId), { headers: NO_STORE });
    } catch (error) {
        console.error('[plus-points] read failed:', error);
        return NextResponse.json({ error: 'points_unavailable' }, { status: 503, headers: NO_STORE });
    }
}
