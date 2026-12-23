import { NextResponse } from 'next/server';
import { z } from 'zod';
import { AstroError, recordPresence } from '@/src/lib/astro/server';
import { eventsAround, inPresenceWindow, isAstroId, publicId } from '@/src/lib/astro/events';
import { journeyPlayer } from '../../journey/auth';
import { astroRun, invalid } from '../http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** No time in the body: the server's clock (and then the database's) decides. */
const body = z.object({ eventId: z.string().max(48).refine(isAstroId).optional(), groupId: z.uuid().optional() }).strict();

/**
 * POST /api/astro/presence — A2 "Tôi đã ở đó": a 3D scene of the Solar System is open now.
 * With `eventId`, that event (409 astro.window outside ±10 minutes); without, every event whose
 * window holds the server's clock now (often none: `recorded` is then empty).
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return invalid();
    const playerId = await journeyPlayer(request);
    if (playerId instanceof NextResponse) return playerId;
    const now = new Date();
    const groupId = parsed.data.groupId ?? null;
    return astroRun(async () => {
        if (parsed.data.eventId) {
            const r = await recordPresence(playerId, parsed.data.eventId, groupId, now);
            return { recorded: [{ eventId: parsed.data.eventId, ...r }] };
        }
        const recorded = [];
        for (const e of eventsAround(now).filter((x) => inPresenceWindow(x, now))) {
            try {
                recorded.push({ eventId: publicId(e), ...(await recordPresence(playerId, e.id, groupId, now)) });
            } catch (error) {
                if (!(error instanceof AstroError)) throw error;
            }
        }
        return { recorded };
    });
}
