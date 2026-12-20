import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { prisma } from '@/src/lib/prisma';
import { isMinor } from '@/src/lib/player/age';
import { onlineCoopAllowed } from '@/src/lib/coop/online';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/**
 * GET /api/coop/allowed → { allowed }
 *
 * Whether this visitor may open or join an online room (src/lib/coop/online.ts).
 * Xe ủi tuyết asks before it loads any network code. Read only; nothing stored.
 */
export async function GET() {
    const userId = await getUserId().catch(() => null);
    if (!userId) return NextResponse.json({ allowed: false, reason: 'sign-in' }, { headers: NO_STORE });
    const user = await prisma.user
        .findUnique({ where: { id: userId }, select: { birthYear: true, isBanned: true } })
        .catch(() => null);
    if (!user || user.isBanned) return NextResponse.json({ allowed: false, reason: 'account' }, { headers: NO_STORE });
    const allowed = onlineCoopAllowed(true, { birthYear: user.birthYear, minor: isMinor(user.birthYear) });
    const reason = allowed ? undefined : user.birthYear == null ? 'birth-year' : 'age';
    return NextResponse.json({ allowed, ...(reason ? { reason } : {}) }, { headers: NO_STORE });
}
