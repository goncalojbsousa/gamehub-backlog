/** A signed-in player's game saves (docs/nghiep-vu/100-ban-luu-toan-cuc.md). Written only by app_private.save_player_game. */
import { prisma } from '@/src/lib/prisma';
import type { GameSave, SaveCopy } from './rules';

interface Row {
    rev: string;
    state: string;
    progress: number | null;
    savedAt: Date;
    prevRev: string | null;
    prevState: string | null;
    prevProgress: number | null;
    prevSavedAt: Date | null;
}

const toSave = (r: Row): GameSave => ({
    rev: r.rev,
    state: r.state,
    progress: r.progress,
    savedAt: r.savedAt.toISOString(),
    previous: r.prevRev && r.prevState !== null && r.prevSavedAt
        ? { rev: r.prevRev, state: r.prevState, progress: r.prevProgress, savedAt: r.prevSavedAt.toISOString() }
        : null,
});

export async function readGameSave(playerId: string, gameSlug: string): Promise<GameSave | null> {
    const row = await prisma.playerGameSave.findUnique({ where: { playerId_gameSlug: { playerId, gameSlug } } });
    return row ? toSave(row) : null;
}

/** Keeps one copy by the rule of ./rules.ts and returns what is kept: maybe the other machine's. */
export async function writeGameSave(playerId: string, gameSlug: string, copy: SaveCopy, base: string | null, keep: boolean): Promise<GameSave> {
    const rows = await prisma.$queryRaw<Row[]>`
        SELECT * FROM app_private.save_player_game(${playerId}::uuid, ${gameSlug}::text, ${copy.rev}::uuid, ${copy.state}::text,
            ${copy.progress}::integer, ${copy.savedAt}::timestamptz, ${base}::uuid, ${keep}::boolean)`;
    return toSave(rows[0]);
}
