import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { adminGuides, reviewGuide } from '@/src/lib/guide-videos/db';
import { parseAdminChange, type GuideStatus } from '@/src/lib/guide-videos/rules';
import { guidesChanged } from '@/src/lib/guide-videos/server';
import { askYouTube, youTubeReady } from '@/src/lib/guide-videos/youtube';

/** GET /api/admin/guide-videos?status=PENDING|APPROVED|REJECTED — the review queue of doc 159. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const raw = new URL(request.url).searchParams.get('status');
    const status: GuideStatus = raw === 'APPROVED' || raw === 'REJECTED' ? raw : 'PENDING';
    try {
        return NextResponse.json({ ...(await adminGuides(status)), ready: youTubeReady() }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('guide video queue failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** PATCH /api/admin/guide-videos { id, status } — approve, refuse, take down. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = parseAdminChange(await request.json().catch(() => null));
    if (!parsed) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
    try {
        const result = await reviewGuide(admin.id, parsed.id, parsed.status, askYouTube);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.error === 'missing' ? 404 : 409 });
        guidesChanged();
        return NextResponse.json({ ok: true });
    } catch (error) {
        const note = error instanceof Error ? error.message.slice(0, 80) : 'unknown';
        console.error('guide video review failed', note);
        if (note.startsWith('youtube_')) return NextResponse.json({ error: 'youtube' }, { status: 503 });
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
