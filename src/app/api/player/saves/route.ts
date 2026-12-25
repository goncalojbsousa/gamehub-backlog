import { NextResponse } from 'next/server';
import { z } from 'zod';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { findGame } from '@/src/lib/catalog/studio';
import { readJson } from '@/src/lib/gamification/http';
import { dbErrorCode, playerError, resolveWriter } from '@/src/lib/player/server';
import { MAX_PROGRESS, goodState } from '@/src/lib/saves/rules';
import { PAINT_SAVE, paintOfState, paintState } from '@/src/lib/chip-items/paint';
import { listGameSaves, readGameSave, writeGameSave } from '@/src/lib/saves/server';

/**
 * A signed-in player's save of one game (docs/nghiep-vu/100-ban-luu-toan-cuc.md). A guest's saves stay on the device.
 *   GET  ?game=<slug>                                                      → { save | null }
 *   GET                                                                    → { saves: [{ game, level, score, done, rev, at }] }: labels, no contents
 *   POST { playerId, gameSlug, rev, state, progress, savedAt, base, keep } → { save }: the copy kept, maybe another machine's
 * One name is no game: `chip-paint`, the colours of Chip's items (docs/nghiep-vu/139). Its contents are ours, so they are checked and kept clean.
 * `state` is the game's own closed box: only this player gets it back, nothing reads it, and it never counts for a ranking.
 */
const NO_STORE = { headers: { 'Cache-Control': 'private, no-store' } };
const slug = z.string().max(64).regex(/^[a-z0-9][a-z0-9-]*$/);
const body = z.object({
    playerId: z.string().uuid(),
    gameSlug: slug,
    rev: z.string().uuid(),
    state: z.string().refine(goodState),
    progress: z.number().int().min(0).max(MAX_PROGRESS).nullable(),
    savedAt: z.string().datetime({ offset: true }),
    base: z.string().uuid().nullable(),
    keep: z.boolean(),
});

export async function GET(request: Request) {
    const asked = new URL(request.url).searchParams.get('game');
    const game = asked === null ? null : slug.safeParse(asked);
    if (game && !game.success) return playerError(400, 'player.invalid', 'A game is needed');
    const writer = await resolveWriter(request, null);
    if (writer instanceof NextResponse) return writer;
    if (writer.kind !== 'account') return playerError(403, 'player.sign_in', 'Saves of a guest stay on the device');
    try {
        return NextResponse.json(game ? { save: await readGameSave(writer.playerId, game.data) } : { saves: await listGameSaves(writer.playerId) }, NO_STORE);
    } catch (error) {
        console.error('[player/saves] read failed', error);
        return playerError(503, 'player.saves_unavailable', 'Saves are unavailable; the device copy is used');
    }
}

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = body.safeParse(await readJson(request));
    if (!parsed.success) return playerError(400, 'player.invalid', 'Invalid save');
    const { playerId, gameSlug, base, keep, ...copy } = parsed.data;
    const writer = await resolveWriter(request, playerId);
    if (writer instanceof NextResponse) return writer;
    if (writer.kind !== 'account') return playerError(403, 'player.sign_in', 'Saves of a guest stay on the device');
    if (gameSlug === PAINT_SAVE) {
        copy.state = paintState(paintOfState(copy.state));
        copy.progress = null;
    } else if (!(await findGame(gameSlug))) return playerError(404, 'player.unknown_game', 'Unknown game');
    try {
        return NextResponse.json({ save: await writeGameSave(writer.playerId, gameSlug, copy, base, keep) }, NO_STORE);
    } catch (error) {
        if (dbErrorCode(error) === 'player_not_writable') return playerError(409, 'player.not_writable', 'Player was merged; sign in');
        if (error instanceof Error && error.message.includes('too_many_saves')) return playerError(422, 'player.too_many_saves', 'Too many saved games');
        console.error('[player/saves] write failed', error);
        return playerError(503, 'player.saves_unavailable', 'Not saved; the device keeps it and tries again');
    }
}
