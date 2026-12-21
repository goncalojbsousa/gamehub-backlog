import { NextResponse } from 'next/server';
import { readJson } from '@/src/lib/gamification/http';
import { requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { createDevlog, devlogGame, studioDevlogs } from '@/src/lib/studio/devlog';
import { devlogSchema } from '@/src/lib/studio/devlog-rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/** The game and the caller's role in its studio, or the 404 (another studio's game looks missing). */
async function access(slug: string) {
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const game = await devlogGame(slug);
    if (!game || !(await studioRole(user.id, game.studioId))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return { user, game };
}

/** GET /api/studio/games/{slug}/devlogs — G7: the game's notes for its studio, with what is left this month. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const a = await access((await params).slug);
    if (a instanceof NextResponse) return a;
    return NextResponse.json({ ...(await studioDevlogs(a.game.slug, a.game.studioId)), live: a.game.active }, { headers: { 'Cache-Control': 'no-store' } });
}

/** POST {body} — a member sends a note to review; players see it once Game9K publishes it. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const a = await access((await params).slug);
    if (a instanceof NextResponse) return a;
    if (!a.game.active) return NextResponse.json({ error: 'locked' }, { status: 409 });
    const parsed = devlogSchema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const r = await createDevlog(a.game, a.user.id, parsed.data.body);
    if (r.ok) return NextResponse.json({ ok: true, id: r.id }, { status: 201 });
    if (r.error === 'problems') return NextResponse.json({ error: 'devlog_problems', problems: r.problems }, { status: 400 });
    return NextResponse.json({ error: r.error === 'pending' ? 'devlog_pending' : 'devlog_limit' }, { status: 429 });
}
