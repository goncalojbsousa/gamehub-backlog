import { NextResponse, type NextRequest } from 'next/server';
import { localePath } from '@/src/lib/i18n/locale-path';
import { langParam } from '@/src/lib/seo/meta';
import { WIKI, wikiPath } from '@/src/lib/wiki/pages';

/** GET /wiki/random → 307 to one page of the wiki, like /random for games. Never cached: every press is a new page. */
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ lang: string }> }) {
    const page = WIKI[Math.floor(Math.random() * WIKI.length)];
    const res = NextResponse.redirect(new URL(localePath(page ? wikiPath(page) : '/wiki', langParam(await params)), req.url), 307);
    res.headers.set('Cache-Control', 'no-store');
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
}
