import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { readJson } from '@/src/lib/gamification/http';
import { findGame } from '@/src/lib/catalog/studio';
import { syncBodySchema, syncEventSchema, type SyncEvent } from '@/src/lib/player/schema';
import { correctSkew } from '@/src/lib/player/skew';
import { dbErrorCode, playerError, progressSnapshot, resolveWriter, throttlePlayer } from '@/src/lib/player/server';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { privacySignal, viaFromReferer } from '@/src/lib/studio/via-rules';
import { recordViaPlay } from '@/src/lib/studio/via';

/**
 * POST /api/player/sync { playerId, events: [...] }  (≤ 100 events)
 *
 * Writes a batch from the device outbox. Shape is checked here; the rules
 * (idempotency, caps, projections, XP, daily challenge, referrals) run in one
 * transaction in app_private.ingest_events. Response:
 *   { accepted: [clientEventId], rejected: [{clientEventId, reason, permanent}], progress }
 * Rows the server refuses for good come back `permanent: true` so the device
 * drops them instead of retrying forever.
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = syncBodySchema.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'player.invalid', 'Invalid sync body');

    const writer = await resolveWriter(request, parsed.data.playerId);
    if (writer instanceof NextResponse) return writer;

    if (!(await throttlePlayer(writer.playerId))) {
        return playerError(429, 'player.too_fast', 'Too many syncs; retry shortly');
    }

    const received = Date.now();
    let valid: SyncEvent[] = [];
    const rejected: { clientEventId: string; reason: string; permanent: boolean }[] = [];
    for (const raw of parsed.data.events) {
        const event = syncEventSchema.safeParse(raw);
        const id = typeof (raw as { clientEventId?: unknown })?.clientEventId === 'string'
            ? (raw as { clientEventId: string }).clientEventId
            : '';
        if (!event.success) {
            if (id) rejected.push({ clientEventId: id, reason: 'invalid', permanent: true });
            continue;
        }
        if (event.data.kind === 'play' && !(await findGame(event.data.gameSlug))) {
            rejected.push({ clientEventId: event.data.clientEventId, reason: 'unknown_game', permanent: true });
            continue;
        }
        valid.push(event.data);
    }

    // Before the lookups above could add to the gap: the time the request came in.
    valid = correctSkew(valid, parsed.data.sentAt, received);

    let accepted: string[] = [];
    if (valid.length) {
        try {
            // G5: sent from a studio link (/play/<game>?via=<code>): the same transaction adds this
            // batch's new rows of that game to the studio's daily totals. Nothing about the player is kept.
            const via = privacySignal(request.headers) ? null : viaFromReferer(request.headers.get('referer'), request.url);
            const ingest = (db: Pick<typeof prisma, '$queryRaw'>) => db.$queryRaw<{ result: string }[]>`
                SELECT app_private.ingest_events(${writer.playerId}::uuid, ${JSON.stringify(valid)}::jsonb)::text AS result`;
            const rows = via
                ? await prisma.$transaction(async (tx) => {
                      const r = await ingest(tx);
                      const ids = valid.filter((e) => e.kind === 'play' && via.slugs.includes(e.gameSlug)).map((e) => e.clientEventId);
                      // A failed count never fails the sync: the savepoint keeps the ingest.
                      await tx.$executeRaw`SAVEPOINT via`;
                      try {
                          await recordViaPlay(tx, writer.playerId, via, ids);
                      } catch (error) {
                          await tx.$executeRaw`ROLLBACK TO SAVEPOINT via`;
                          console.error('[player/sync] via not counted', error);
                      }
                      return r;
                  })
                : await ingest(prisma);
            const result = JSON.parse(rows[0].result) as { accepted: string[]; rejected: typeof rejected };
            accepted = result.accepted;
            rejected.push(...result.rejected);
        } catch (error) {
            const code = dbErrorCode(error);
            if (code === 'player_not_writable') return playerError(409, 'player.not_writable', 'Player was merged; sign in');
            console.error('[player/sync] ingest failed', error);
            return playerError(500, 'player.sync_failed', 'Sync failed; retry later');
        }
    }

    return NextResponse.json({ accepted, rejected, progress: await progressSnapshot(writer.playerId) });
}
