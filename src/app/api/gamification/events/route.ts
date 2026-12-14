'use server';

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { recordEvent } from '@/src/lib/gamification/award';
import {
    ABANDON_MIN_DWELL_MS,
    ABANDON_MIN_DWELL_SECONDS,
    EVENT_RULES,
    isThinkingGame,
    utcDayValue,
    type GamificationEventType,
} from '@/src/lib/gamification/rules';
import { isPlayComboId, targetFrom, targetWhere, type GameTarget } from '@/src/lib/gameTarget';
import { enforceRateLimit, jsonError, readJson, requireApiUser } from '@/src/lib/gamification/http';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { getPlayComboGame } from '@/src/data/playcombo-games';
import { recordParticipation } from '@/src/lib/gamification/family';

/**
 * POST /api/gamification/events
 *
 * The one write entry point of the XP/HP service: the caller states *what
 * happened* (an event type + a game target), never how many XP to add. The
 * route verifies the event against data we already store before awarding:
 *
 *   - GAME_STARTED / GAME_COMPLETED: the user's own status row must currently be
 *     "Playing" / "Played" for that game — so the event cannot be claimed for a
 *     game the player never touched.
 *   - REVIEW_CREATED: a review by this user for that game must exist.
 *   - THINKING_GAME_PLAYED: the target must be an arcade slug from the shipped
 *     catalogue, in a "thinking" category (puzzle / match-3 / mahjong / cards /
 *     quiz / 2048).
 *
 * Idempotency and caps live in `recordEvent()`; this route only reports the
 * outcome (`awarded` true/false, `reason`).
 */
const eventSchema = z.object({
    type: z.enum([
        'GAME_STARTED',
        'GAME_COMPLETED',
        'REVIEW_CREATED',
        'THINKING_GAME_PLAYED',
        'SESSION_ABANDONED',
    ]),
    gameId: z.number().int().positive().optional(),
    playComboId: z.string().max(64).optional(),
    /** Whole seconds spent on the game page; SESSION_ABANDONED needs >= 120. */
    dwellSeconds: z.number().int().min(0).max(86_400).optional(),
});

export async function POST(request: Request) {
    const auth = await requireApiUser();
    if (auth instanceof NextResponse) return auth;

    const limited = await enforceRateLimit();
    if (limited) return limited;

    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON in request body', ERROR_KEYS.JSON_BODY);

    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
        return jsonError(400, 'Invalid event', ERROR_KEYS.VALIDATION);
    }

    const target = targetFrom(parsed.data);
    if (!target) return jsonError(400, 'A game target is required', ERROR_KEYS.VALIDATION);
    if (target.source === 'PLAYCOMBO' && !isPlayComboId(target.playComboId)) {
        return jsonError(400, 'Unknown game', ERROR_KEYS.VALIDATION);
    }

    const type = parsed.data.type as GamificationEventType;

    try {
        const verified = await verifyEvent(auth.userId, type, target, parsed.data.dwellSeconds);
        if (!verified.ok) {
            return jsonError(400, verified.error, ERROR_KEYS.VALIDATION);
        }

        const result = await recordEvent({ userId: auth.userId, type, target });

        // Opening a thinking arcade game is also a family *participation* start
        // (when the player is opted in) - one point per game per UTC day, max
        // ten a day, in its own table. It is not completion and pays no XP
        // beyond the event above.
        if (type === 'THINKING_GAME_PLAYED' && target.source === 'PLAYCOMBO') {
            try {
                await recordParticipation(auth.userId, target.playComboId);
            } catch (participationError) {
                console.error('Family participation failed (event still recorded):', participationError);
            }
        }

        return NextResponse.json(result, { status: 200 });
    } catch (error) {
        console.error('Error recording gamification event:', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}

async function verifyEvent(
    userId: string,
    type: GamificationEventType,
    target: GameTarget,
    dwellSeconds?: number
): Promise<{ ok: true } | { ok: false; error: string }> {
    if (type === 'SESSION_ABANDONED') {
        if (target.source !== 'PLAYCOMBO') {
            return { ok: false, error: 'SESSION_ABANDONED only applies to arcade games' };
        }
        const game = getPlayComboGame(target.playComboId);
        if (!game || !isThinkingGame(game.category)) {
            return { ok: false, error: 'Not a thinking game' };
        }
        // A peek shorter than the dwell threshold is not an abandoned round.
        if ((dwellSeconds ?? 0) < ABANDON_MIN_DWELL_SECONDS) {
            return { ok: false, error: 'Session too short to count as abandoned' };
        }
        // The dwell time is client-reported, so it cannot be the only gate:
        // there must be a THINKING_GAME_PLAYED award for this game from at
        // least ABANDON_MIN_DWELL_SECONDS ago (same UTC day), i.e. the player
        // really did open it earlier in this session.
        const playedToday = await prisma.xpLedgerEntry.findFirst({
            where: {
                userId,
                eventType: 'THINKING_GAME_PLAYED',
                playComboId: target.playComboId,
                utcDay: utcDayValue(),
                createdAt: { lte: new Date(Date.now() - ABANDON_MIN_DWELL_MS) },
            },
            select: { id: true },
        });
        if (!playedToday) {
            return { ok: false, error: 'No qualifying play session found today' };
        }
        return { ok: true };
    }

    if (type === 'THINKING_GAME_PLAYED') {
        if (target.source !== 'PLAYCOMBO') {
            return { ok: false, error: 'THINKING_GAME_PLAYED only applies to arcade games' };
        }
        const game = getPlayComboGame(target.playComboId);
        if (!game || !isThinkingGame(game.category)) {
            return { ok: false, error: 'Not a thinking game' };
        }
        return { ok: true };
    }

    if (type === 'REVIEW_CREATED') {
        const review = await prisma.review.findFirst({
            where: { userId, ...targetWhere(target) },
            select: { id: true },
        });
        if (!review) return { ok: false, error: 'No review exists for this game' };
        return { ok: true };
    }

    const expectedStatus = type === 'GAME_STARTED' ? 'Playing' : 'Played';
    const row = await prisma.userGameStatus.findFirst({
        where: { userId, ...targetWhere(target), status: expectedStatus },
        select: { id: true },
    });
    if (!row) {
        return {
            ok: false,
            error: `Event requires the game's status to be "${expectedStatus}"`,
        };
    }
    return { ok: true };
}

/**
 * GET /api/gamification/events
 * The event catalogue (same payload as /api/gamification/rules), so a client
 * that only knows about this endpoint can still discover the event names.
 */
export async function GET() {
    return NextResponse.json({ events: Object.values(EVENT_RULES) });
}
