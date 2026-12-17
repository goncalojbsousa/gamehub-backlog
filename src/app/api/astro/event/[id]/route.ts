import { NextResponse } from 'next/server';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ensurePrimaryPlayer } from '@/src/lib/player/store';
import { resolveWriter } from '@/src/lib/player/server';
import { AstroError, astroEventPage } from '@/src/lib/astro/server';
import { isAstroId } from '@/src/lib/astro/events';
import { astroRun, invalid } from '../../http';

type Ctx = { params: Promise<{ id: string }> };

/** Who asks, if anyone: a guest by its device headers, else the signed-in account's player, else nobody. */
async function viewer(request: Request): Promise<string | null> {
    if (request.headers.get('x-player-id')) {
        const w = await resolveWriter(request, null);
        return w instanceof NextResponse ? null : w.playerId;
    }
    const userId = await getUserId();
    return userId ? ensurePrimaryPlayer(userId) : null;
}

/** GET /api/astro/event/[id] — one appointment: the line challenge (answer after the deadline only), Bảng vàng, my moment. */
export async function GET(request: Request, { params }: Ctx) {
    const { id } = await params;
    if (!isAstroId(id)) return invalid();
    const playerId = await viewer(request);
    return astroRun(async () => {
        const page = await astroEventPage(id, playerId);
        if (!page) throw new AstroError('astro.not_found', 404);
        return page;
    });
}
