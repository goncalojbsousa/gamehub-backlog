import { NextResponse } from 'next/server';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { findNews } from '@/src/lib/news/articles';
import { addComment } from '@/src/lib/news-comments/db';
import { parseComment } from '@/src/lib/news-comments/rules';
import { cachedComments } from '@/src/lib/news-comments/server';

/** GET /api/news/comments?article={slug} — the approved comments, for anyone (doc 140). No account, age or email in it. */
export async function GET(request: Request) {
    const news = findNews(new URL(request.url).searchParams.get('article') ?? '');
    if (!news) return jsonError(404, 'Unknown article', ERROR_KEYS.VALIDATION);
    return NextResponse.json({ items: await cachedComments(news.slug) }, { headers: { 'Cache-Control': 'no-store' } });
}

const REFUSED = { age: 403, rate: 429, personal: 422, words: 422 } as const;

/**
 * POST /api/news/comments { article, preset, topic? } or { article, text } — signed-in accounts only. Own words only
 * from 18 years on. Nothing is public before an admin approves it.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireApiUser();
    if (user instanceof NextResponse) return user;
    const input = parseComment(await readJson(request));
    if (!input) return jsonError(400, 'Invalid comment', ERROR_KEYS.VALIDATION);
    if (!findNews(input.slug)) return jsonError(404, 'Unknown article', ERROR_KEYS.VALIDATION);
    try {
        const result = await addComment(user.userId, input);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: REFUSED[result.error] });
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        // Never the text: only what went wrong.
        console.error('news comment failed', error instanceof Error ? error.name : 'unknown');
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
