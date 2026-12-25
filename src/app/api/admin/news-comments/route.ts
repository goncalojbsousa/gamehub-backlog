import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { adminComments, reviewComment } from '@/src/lib/news-comments/db';
import { parseAdminChange, type CommentStatus } from '@/src/lib/news-comments/rules';
import { commentsChanged } from '@/src/lib/news-comments/server';

/** GET /api/admin/news-comments?status=PENDING|APPROVED|REJECTED — the review queue of doc 140. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const raw = new URL(request.url).searchParams.get('status');
    const status: CommentStatus = raw === 'APPROVED' || raw === 'REJECTED' ? raw : 'PENDING';
    try {
        return NextResponse.json(await adminComments(status), { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('news comment queue failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** PATCH /api/admin/news-comments { id, status?, showName?, reply? } — approve, refuse, take down, or reply in public. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = parseAdminChange(await request.json().catch(() => null));
    if (!parsed) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        if (!(await reviewComment(admin.id, parsed.id, parsed.change))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        commentsChanged();
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('news comment review failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
