import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { reportComment } from '@/src/lib/news-comments/db';
import { isId, parseReason } from '@/src/lib/news-comments/rules';
import { commentsChanged } from '@/src/lib/news-comments/server';

/** POST /api/news/comments/{id}/report { reason } — at most 10 a day; three open reports hide a comment until an admin looks. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const reason = parseReason(await readJson(request));
    if (!isId(id) || !reason) return jsonError(400, 'Invalid report', ERROR_KEYS.VALIDATION);
    try {
        const result = await reportComment(user.userId, id, reason);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.error === 'rate' ? 429 : 404 });
        if (result.hidden) commentsChanged();
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        console.error('news comment report failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
