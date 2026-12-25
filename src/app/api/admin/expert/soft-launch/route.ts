import { NextResponse } from 'next/server';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { decisionSchema, defaultsSchema } from '@/src/lib/expert/rules';
import { board, decide, setDefaults } from '@/src/lib/expert/server';
import { softLaunchGames } from '@/src/lib/expert/soft-launch';
import { body, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

/** GET /api/admin/expert/soft-launch[?slug=] — games in soft launch, or one game's board. */
export async function GET(request: Request) {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const slug = new URL(request.url).searchParams.get('slug');
    if (!slug) return NextResponse.json({ games: await softLaunchGames() });
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug)) return NextResponse.json({ error: 'invalid' }, { status: 400 });
    return respond(await board(slug));
}

/** POST — admin decides: expand, fix and retry, or stop, with a reason. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const input = await body(request, decisionSchema);
    if (input instanceof NextResponse) return input;
    return respond(await decide(v, input));
}

/** PATCH {d1Pct, d7Pct} — admin adjusts the two return thresholds used by new briefs and self-sent games. */
export async function PATCH(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const input = await body(request, defaultsSchema);
    if (input instanceof NextResponse) return input;
    return respond(await setDefaults(v, input));
}
