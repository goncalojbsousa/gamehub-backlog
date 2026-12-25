/**
 * Shape validation of what the device sends (zod). The RULES (caps, merges,
 * idempotency) live in SQL: app_private.ingest_events / link_player.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { DEVICE_SECRET_RE, SHARE_CODE_RE } from './ids';
import { MAX_PLAY_TIME_CHUNK_MS } from './limits';

export { MAX_PLAY_TIME_CHUNK_MS };

const uuid = z.string().uuid();
const slug = z.string().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/);
const isoTime = z.string().datetime({ offset: true });

export const MAX_BATCH = 100;

const base = {
    clientEventId: uuid,
    originPlayerId: uuid,
    occurredAt: isoTime,
};

const playEvent = z
    .object({
        ...base,
        kind: z.literal('play'),
        type: z.enum(['GAME_LOAD', 'ROUND_START', 'ROUND_END', 'PLAY_TIME']),
        gameSlug: slug,
        score: z.number().int().min(-1e12).max(1e12).optional(),
        durationMs: z.number().int().min(0).max(3_600_000).optional(),
    })
    .refine((e) => e.type !== 'PLAY_TIME' || (e.durationMs !== undefined && e.durationMs <= MAX_PLAY_TIME_CHUNK_MS), {
        message: 'PLAY_TIME needs durationMs ≤ 5 minutes',
    });

/**
 * Postgres refuses NUL and half an emoji (text cut at 200 characters) in jsonb, and with it the whole
 * batch, which the device would then send for ever: such characters are dropped, the event is kept.
 */
export const storableText = (s: string) => s.replace(/\u0000|[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');

const propValue = z.union([z.string().max(200).transform(storableText), z.number(), z.boolean(), z.null()]);

const trackEvent = z
    .object({
        ...base,
        kind: z.literal('track'),
        name: z.string().regex(/^[a-z][a-z0-9_]{1,39}$/),
        props: z.record(z.string().max(40).refine((k) => k === storableText(k)), propValue).optional(),
    })
    .refine((e) => !e.props || JSON.stringify(e.props).length <= 1500, { message: 'props too large' });

export const syncEventSchema = z.union([playEvent, trackEvent]);
export type SyncEvent = z.infer<typeof syncEventSchema>;

export const syncBodySchema = z.object({
    playerId: uuid,
    events: z.array(z.unknown()).max(MAX_BATCH),
    /** The device's clock as it sends (skew.ts); older pages do not send it. */
    sentAt: isoTime.optional().catch(undefined),
});

export const guestProofSchema = z.object({
    playerId: uuid,
    secret: z.string().regex(DEVICE_SECRET_RE),
});

export const shareCodeSchema = z.string().regex(SHARE_CODE_RE);
