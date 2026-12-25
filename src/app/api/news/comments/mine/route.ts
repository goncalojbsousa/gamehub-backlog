import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { jsonError, requireApiUser } from '@/src/lib/gamification/http';
import { myComments } from '@/src/lib/news-comments/db';
import { isNewsSlug } from '@/src/lib/news-comments/rules';

/** GET /api/news/comments/mine?article={slug} — what I sent under this article, waiting ones too, and what I may send. */
export async function GET(request: Request) {
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const slug = new URL(request.url).searchParams.get('article');
    if (!isNewsSlug(slug)) return jsonError(400, 'Invalid article', ERROR_KEYS.VALIDATION);
    try {
        return NextResponse.json(await myComments(user.userId, slug), { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('my news comments failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
