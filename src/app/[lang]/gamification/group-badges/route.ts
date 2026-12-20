import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { loadGroupBadges } from './data';

export const dynamic = 'force-dynamic';

/** GET /gamification/group-badges — S7: the signed-in player's group badges (own page: group names shown). */
export async function GET() {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ badges: [] }, { status: 401, headers: { 'Cache-Control': 'private, no-store' } });
    return NextResponse.json({ badges: await loadGroupBadges(userId, 'own') }, { headers: { 'Cache-Control': 'private, no-store' } });
}
