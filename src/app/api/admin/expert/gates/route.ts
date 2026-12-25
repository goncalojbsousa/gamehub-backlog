import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { openSelfTrack, selfTrack } from '@/src/lib/expert/server';
import { body, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

const slug = z.string().trim().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/);

/** GET /api/admin/expert/gates?slug= — G3 and G4 of a game a studio sent on its own. */
export async function GET(request: Request) {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const s = slug.safeParse(new URL(request.url).searchParams.get('slug') ?? '');
    if (!s.success) return NextResponse.json({ error: 'invalid' }, { status: 400 });
    return respond(await selfTrack(s.data));
}

/** POST {gameSlug} — admin opens G3–G4 for an approved studio game. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const input = await body(request, z.object({ gameSlug: slug }).strict());
    if (input instanceof NextResponse) return input;
    return respond(await openSelfTrack(v, input.gameSlug));
}
