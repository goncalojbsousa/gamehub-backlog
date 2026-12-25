import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { withdrawComment } from '@/src/lib/news-comments/db';
import { isId } from '@/src/lib/news-comments/rules';
import { commentsChanged } from '@/src/lib/news-comments/server';

/** DELETE /api/news/comments/{id} — take back one's own comment: its words are erased at once. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    if (!isId(id)) return jsonError(400, 'Invalid id', ERROR_KEYS.VALIDATION);
    try {
        if (!(await withdrawComment(user.userId, id))) return jsonError(404, 'Not found', ERROR_KEYS.VALIDATION);
        commentsChanged();
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('news comment withdrawal failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
