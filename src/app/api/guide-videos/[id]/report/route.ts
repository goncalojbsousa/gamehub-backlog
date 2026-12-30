import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { reportGuide } from '@/src/lib/guide-videos/db';
import { isId, parseReason } from '@/src/lib/guide-videos/rules';
import { guidesChanged } from '@/src/lib/guide-videos/server';

/** POST /api/guide-videos/{id}/report { reason } — at most 10 a day; one report hides a video until an admin looks. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const reason = parseReason(await readJson(request));
    if (!isId(id) || !reason) return jsonError(400, 'Invalid report', ERROR_KEYS.VALIDATION);
    try {
        const result = await reportGuide(user.userId, id, reason);
        if (result !== 'ok') return NextResponse.json({ error: result }, { status: result === 'rate' ? 429 : 404 });
        guidesChanged();
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        console.error('guide video report failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
