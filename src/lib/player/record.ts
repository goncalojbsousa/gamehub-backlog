/**
 * Record an event on the device: the outbox row AND the local projection are
 * written in one IndexedDB transaction, so the result card (A4) can show the
 * new best score instantly and offline, and nothing shown is missing from the
 * outbox. The server recomputes everything on sync; its numbers win.
 */

import { getAllByPlayer, inTx, req } from './db';
import { uuidv7, vnDay } from './ids';
import type { EventBody, LocalDay, LocalGameStat, OutboxEvent, PlayEventBody, ScoreOrder } from './types';

export const MAX_RECENT = 20;

export interface RecordResult {
    event: OutboxEvent;
    stat: LocalGameStat | null;
    day: LocalDay | null;
    /** ROUND_END only: the score beat the previous personal best. */
    personalBest: boolean;
    previousBest: number | null;
    /** First event ever recorded for this game by this player. */
    newGame?: boolean;
}

export function betterScore(order: ScoreOrder, a: number | null, b: number | null): number | null {
    if (a === null) return b;
    if (b === null) return a;
    return order === 'ASC' ? Math.min(a, b) : Math.max(a, b);
}

export function isBetter(order: ScoreOrder, candidate: number, current: number | null): boolean {
    if (current === null) return true;
    return order === 'ASC' ? candidate < current : candidate > current;
}

/** Pure projection step, shared with tests. */
export function applyToStat(
    stat: LocalGameStat | undefined,
    playerId: string,
    body: PlayEventBody,
    at: string,
    order: ScoreOrder
): { stat: LocalGameStat; personalBest: boolean; previousBest: number | null } {
    const next: LocalGameStat = stat
        ? { ...stat }
        : {
              playerId,
              gameSlug: body.gameSlug,
              rounds: 0,
              playMs: 0,
              bestScore: null,
              bestScoreAt: null,
              firstPlayedAt: at,
              lastPlayedAt: at,
          };
    const previousBest = next.bestScore;
    let personalBest = false;
    if (body.type === 'ROUND_END') {
        next.rounds += 1;
        if (typeof body.score === 'number' && isBetter(order, body.score, next.bestScore)) {
            personalBest = true;
            next.bestScore = body.score;
            next.bestScoreAt = at;
        }
    }
    if (body.type === 'PLAY_TIME' && typeof body.durationMs === 'number') next.playMs += body.durationMs;
    if (at > next.lastPlayedAt) next.lastPlayedAt = at;
    if (at < next.firstPlayedAt) next.firstPlayedAt = at;
    return { stat: next, personalBest, previousBest };
}

export function applyToDay(day: LocalDay | undefined, playerId: string, body: PlayEventBody, dayKey: string): LocalDay {
    const next: LocalDay = day
        ? { ...day, gameMs: { ...day.gameMs } }
        : { playerId, day: dayKey, rounds: 0, playMs: 0, gameMs: {} };
    if (body.type === 'ROUND_END') next.rounds += 1;
    if (body.type === 'PLAY_TIME' && typeof body.durationMs === 'number') {
        next.playMs += body.durationMs;
        next.gameMs[body.gameSlug] = (next.gameMs[body.gameSlug] ?? 0) + body.durationMs;
    }
    return next;
}

export async function recordEvent(
    playerId: string,
    body: EventBody,
    options: { scoreOrder?: ScoreOrder; now?: Date } = {}
): Promise<RecordResult> {
    const now = options.now ?? new Date();
    const at = now.toISOString();
    const event: OutboxEvent = {
        clientEventId: uuidv7(now.getTime()),
        originPlayerId: playerId,
        playerId,
        occurredAt: at,
        body,
        attempts: 0,
        nextAttemptAt: 0,
    };

    if (body.kind !== 'play') {
        await inTx(['outbox'], 'readwrite', (tx) => req(tx.objectStore('outbox').add(event)));
        return { event, stat: null, day: null, personalBest: false, previousBest: null };
    }

    const order = options.scoreOrder ?? 'DESC';
    const dayKey = vnDay(now);
    return inTx(['outbox', 'gameStats', 'days', 'recent'], 'readwrite', async (tx) => {
        await req(tx.objectStore('outbox').add(event));

        const stats = tx.objectStore('gameStats');
        const prevStat = (await req(stats.get([playerId, body.gameSlug]))) as LocalGameStat | undefined;
        const { stat, personalBest, previousBest } = applyToStat(prevStat, playerId, body, at, order);
        await req(stats.put(stat));

        const days = tx.objectStore('days');
        const prevDay = (await req(days.get([playerId, dayKey]))) as LocalDay | undefined;
        const day = applyToDay(prevDay, playerId, body, dayKey);
        const newGame = prevStat === undefined;
        if (newGame) day.newGames = (day.newGames ?? 0) + 1;
        if (personalBest && previousBest !== null) day.bests = (day.bests ?? 0) + 1;
        await req(days.put(day));

        if (body.type === 'GAME_LOAD' || body.type === 'ROUND_START') {
            const recent = tx.objectStore('recent');
            const row = (await req(recent.get(playerId))) as { ids: string[] } | undefined;
            const ids = [body.gameSlug, ...(row?.ids ?? []).filter((id) => id !== body.gameSlug)].slice(0, MAX_RECENT);
            await req(recent.put({ playerId, ids }));
        }
        return { event, stat, day, personalBest, previousBest, newGame };
    });
}

/** Rounds finished on this device by this player, over every game. */
export async function totalRounds(playerId: string): Promise<number> {
    return inTx(['gameStats'], 'readonly', async (tx) => {
        const rows = await getAllByPlayer<LocalGameStat>(tx, 'gameStats', playerId);
        return rows.reduce((sum, row) => sum + row.rounds, 0);
    });
}

export async function getMeta<T>(key: string): Promise<T | null> {
    return inTx(['meta'], 'readonly', async (tx) => {
        const row = (await req(tx.objectStore('meta').get(key))) as { key: string; value: T } | undefined;
        return row ? row.value : null;
    });
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
    await inTx(['meta'], 'readwrite', (tx) => req(tx.objectStore('meta').put({ key, value })));
}

export async function readRecent(playerId: string): Promise<string[]> {
    return inTx(['recent'], 'readonly', async (tx) => {
        const row = (await req(tx.objectStore('recent').get(playerId))) as { ids: string[] } | undefined;
        return row?.ids ?? [];
    });
}

export async function readGameStat(playerId: string, gameSlug: string): Promise<LocalGameStat | null> {
    return inTx(['gameStats'], 'readonly', async (tx) => {
        const row = (await req(tx.objectStore('gameStats').get([playerId, gameSlug]))) as LocalGameStat | undefined;
        return row ?? null;
    });
}

export async function readDay(playerId: string, day: string = vnDay()): Promise<LocalDay | null> {
    return inTx(['days'], 'readonly', async (tx) => {
        const row = (await req(tx.objectStore('days').get([playerId, day]))) as LocalDay | undefined;
        return row ?? null;
    });
}

/** Every game this player has played on this device (A1 taste). */
export async function readAllGameStats(playerId: string): Promise<LocalGameStat[]> {
    return inTx(['gameStats'], 'readonly', (tx) => getAllByPlayer<LocalGameStat>(tx, 'gameStats', playerId));
}
