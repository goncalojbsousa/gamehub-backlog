/** A signed-in player's game saves (docs/nghiep-vu/100-ban-luu-toan-cuc.md). Written only by app_private.save_player_game. */
import { prisma } from '@/src/lib/prisma';
import { PAINT_SAVE } from '@/src/lib/chip-items/paint';
import type { SaveListItem } from './device';
import { labelOf, type GameSave, type SaveCopy } from './rules';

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

/** The newest saves by their labels, for "Đang chơi dở". Contents stay here: up to 32 KB each, so only a few are read. */
const LISTED = 20;
export async function listGameSaves(playerId: string): Promise<SaveListItem[]> {
    const rows = await prisma.playerGameSave.findMany({ where: { playerId, gameSlug: { not: PAINT_SAVE } }, orderBy: { savedAt: 'desc' }, take: LISTED, select: { gameSlug: true, rev: true, state: true, savedAt: true } });
    return rows.map((r) => ({ ...labelOf(r.state), game: r.gameSlug, rev: r.rev, at: r.savedAt.toISOString() }));
}

/** Keeps one copy by the rule of ./rules.ts and returns what is kept: maybe the other machine's. */
export async function writeGameSave(playerId: string, gameSlug: string, copy: SaveCopy, base: string | null, keep: boolean): Promise<GameSave> {
    const rows = await prisma.$queryRaw<Row[]>`
        SELECT * FROM app_private.save_player_game(${playerId}::uuid, ${gameSlug}::text, ${copy.rev}::uuid, ${copy.state}::text,
            ${copy.progress}::integer, ${copy.savedAt}::timestamptz, ${base}::uuid, ${keep}::boolean)`;
    return toSave(rows[0]);
}
