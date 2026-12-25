import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { studioRole } from '@/src/lib/studio/server';
import { studioJamState } from '@/src/lib/jams/server';

/**
 * GET /api/jams/{slug}/status?studio=<id> — doc 70: whether a studio may enter the jam now (open,
 * not full, deadline) and its own entry. The entry is only told to a member of that studio.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const studio = new URL(request.url).searchParams.get('studio');
    let studioId: string | null = null;
    if (studio && /^[0-9a-f-]{36}$/i.test(studio)) {
        const session = await auth();
        if (session?.user?.id && (await studioRole(session.user.id, studio))) studioId = studio;
    }
    const state = await studioJamState(slug, studioId);
    if (!state) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(state, { headers: { 'Cache-Control': 'private, no-store' } });
}
