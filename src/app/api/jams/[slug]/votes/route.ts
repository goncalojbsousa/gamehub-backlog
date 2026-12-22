import { NextResponse } from 'next/server';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { auth } from '@/src/lib/auth/authConfig';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findJam } from '@/src/lib/jams/rules';
import { JAM_ERROR_STATUS, jamError } from '@/src/lib/jams/server';
import { castVote, voteState } from '@/src/lib/jams/votes';

const NO_STORE = { headers: { 'Cache-Control': 'private, no-store' } };

/** GET /api/jams/{slug}/votes — doc 70 §6a: what this player may vote for today. Never a vote count. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    if (!findJam(slug)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const session = await auth();
    return NextResponse.json(await voteState(slug, session?.user?.id ?? null), NO_STORE);
}

/** POST {entryId} — today's vote. The database keeps the rules: window, account age, one round played, one a day. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const { slug } = await params;
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const parsed = z.object({ entryId: z.uuid() }).strict().safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        await castVote(slug, parsed.data.entryId, session.user.id);
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        const code = jamError(error);
        if (code) return NextResponse.json({ error: `jam_${code}` }, { status: JAM_ERROR_STATUS[code] ?? 409 });
        throw error;
    }
}
