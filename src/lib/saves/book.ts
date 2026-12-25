/**
 * Game saves in IndexedDB: rows of the `meta` store, keyed save:<player>:<game>, so the store's version stays
 * the same. What identity.ts moves on sign-in and removes on sign-out; the play page uses ./device.ts.
 */
import { req } from '@/src/lib/player/db';
import { copyOf, mergeSave, type GameSave } from './rules';

export interface DeviceSave extends GameSave {
    game: string;
    /** rev of the account's copy this one follows; null when the account has none we know of. */
    synced: string | null;
    /** The rev that asked the account to keep its copy as `previous` (a restart, a conflict); null when nothing did. */
    keep: string | null;
    /** rev of the last copy made on this device, kept or not: which side is "this machine" (wentApart in ./rules.ts). */
    mine?: string;
}

export const isDirty = (row: DeviceSave): boolean => row.rev !== row.synced;
const prefix = (playerId: string) => `save:${playerId}:`;

/** All of these run inside a transaction that holds `meta`. */
export async function readRow(tx: IDBTransaction, playerId: string, game: string): Promise<DeviceSave | null> {
    const row = (await req(tx.objectStore('meta').get(prefix(playerId) + game))) as { value?: DeviceSave } | undefined;
    return row?.value ?? null;
}

export async function writeRow(tx: IDBTransaction, playerId: string, row: DeviceSave): Promise<DeviceSave> {
    await req(tx.objectStore('meta').put({ key: prefix(playerId) + row.game, value: row }));
    return row;
}

export async function rowsOf(tx: IDBTransaction, playerId: string): Promise<DeviceSave[]> {
    const from = prefix(playerId);
    const keys = (await req(tx.objectStore('meta').getAllKeys())) as string[];
    const rows: DeviceSave[] = [];
    for (const key of keys) if (key.startsWith(from)) rows.push(((await req(tx.objectStore('meta').get(key))) as { value: DeviceSave }).value);
    return rows;
}

async function dropRows(tx: IDBTransaction, playerId: string, rows: DeviceSave[]): Promise<void> {
    for (const row of rows) await req(tx.objectStore('meta').delete(prefix(playerId) + row.game));
}

/** Sign-out: only what the account already has leaves the device. */
export async function dropSent(tx: IDBTransaction, playerId: string): Promise<void> {
    await dropRows(tx, playerId, (await rowsOf(tx, playerId)).filter((row) => !isDirty(row)));
}

/** A copy made on this device meets the row that is kept. `keep`: the game said it starts over. */
export function follow(row: DeviceSave | null, game: string, copy: GameSave | Omit<GameSave, 'previous'>, base: string | null, keep = false): { row: DeviceSave; won: boolean } {
    const { save, won } = mergeSave(row, copy, base, keep);
    if (!row) return { row: { ...save, game, synced: null, keep: null }, won };
    if (!won) return { row: { ...row, ...save }, won };
    // The copy left behind here must stay behind in the account too.
    return { row: { ...save, game, synced: row.synced, keep: save.previous?.rev === row.rev ? save.rev : row.keep }, won };
}

/** Sign-in: a guest's saves join the account's by the same rule; ./device.ts then sends them. */
export async function moveRows(tx: IDBTransaction, from: string, to: string): Promise<void> {
    const rows = await rowsOf(tx, from);
    for (const row of rows) {
        const mine = await readRow(tx, to, row.game);
        await writeRow(tx, to, mine ? { ...follow(mine, row.game, copyOf(row), null).row, mine: row.mine ?? row.rev } : { ...row, synced: null });
    }
    await dropRows(tx, from, rows);
}
