/**
 * Game saves on this device and their way to the account (docs/nghiep-vu/100-ban-luu-toan-cuc.md).
 * The device copy is written first, always; the account's copy follows. A guest has the device copy only.
 */
import { inTx } from '@/src/lib/player/db';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { follow, isDirty, readRow, rowsOf, writeRow, type DeviceSave } from './book';
import { labelOf, mergeSave, type GameSave, type SaveCopy, type SaveLabel } from './rules';

type FetchLike = typeof fetch;
export interface SaveOptions {
    fetchImpl?: FetchLike;
    keepalive?: boolean;
}

export const readSave = (playerId: string, game: string): Promise<DeviceSave | null> => inTx(['meta'], 'readonly', (tx) => readRow(tx, playerId, game));

export function keepSave(playerId: string, game: string, copy: SaveCopy, base: string | null, keep = false): Promise<{ row: DeviceSave; won: boolean }> {
    return inTx(['meta'], 'readwrite', async (tx) => {
        const r = follow(await readRow(tx, playerId, game), game, copy, base, keep);
        r.row.mine = copy.rev;
        await writeRow(tx, playerId, r.row);
        return r;
    });
}

/** The previous copy becomes the current one, and the other way round: done twice, nothing has changed. */
export function restoreSave(playerId: string, game: string, now: string): Promise<DeviceSave | null> {
    return inTx(['meta'], 'readwrite', async (tx) => {
        const row = await readRow(tx, playerId, game);
        if (!row?.previous) return null;
        const rev = crypto.randomUUID();
        return writeRow(tx, playerId, { ...follow(row, game, { ...row.previous, rev, savedAt: now }, row.rev, true).row, mine: rev });
    });
}

/** The account's answer to `sent` meets the device copy, which may have moved on meanwhile. */
function settle(row: DeviceSave, sent: DeviceSave, server: GameSave): DeviceSave {
    const keep = row.keep === sent.keep ? null : row.keep, { mine } = row;
    if (server.rev === sent.rev) return row.rev === sent.rev ? { ...row, ...server, previous: server.previous ?? row.previous, synced: server.rev, keep } : { ...row, synced: server.rev, keep };
    if (row.rev === sent.rev) return { ...server, game: row.game, synced: server.rev, keep: null, mine };
    const { save, won } = mergeSave(server, row, null);
    return { ...save, game: row.game, synced: server.rev, keep: won ? save.rev : null, mine };
}

const sending = new Map<string, Promise<void>>();

/** Sends the device copy when the account does not have it yet. Quiet on failure: it stays marked and goes with the next try. */
export function pushSave(identity: ActiveIdentity, game: string, options: SaveOptions = {}): Promise<void> {
    if (identity.kind !== 'account') return Promise.resolve();
    const key = `${identity.playerId}:${game}`;
    // One at a time per game: the next one starts from the answer of the one before.
    const run = (sending.get(key) ?? Promise.resolve()).then(() => push(identity.playerId, game, options)).catch(() => undefined);
    sending.set(key, run);
    void run.then(() => {
        if (sending.get(key) === run) sending.delete(key);
    });
    return run;
}

async function push(playerId: string, game: string, { fetchImpl = fetch, keepalive }: SaveOptions): Promise<void> {
    const sent = await readSave(playerId, game);
    if (!sent || !isDirty(sent)) return;
    const { rev, state, progress, savedAt } = sent;
    const res = await fetchImpl('/api/player/saves', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        keepalive,
        body: JSON.stringify({ playerId, gameSlug: game, rev, state, progress, savedAt, base: sent.synced, keep: sent.keep !== null }),
    });
    if (!res.ok) return;
    const { save } = (await res.json()) as { save: GameSave };
    await inTx(['meta'], 'readwrite', async (tx) => {
        const row = await readRow(tx, playerId, game);
        if (row) await writeRow(tx, playerId, settle(row, sent, save));
    });
}

async function pull(playerId: string, game: string, { fetchImpl = fetch }: SaveOptions): Promise<void> {
    const res = await fetchImpl(`/api/player/saves?game=${encodeURIComponent(game)}`, { credentials: 'same-origin' });
    if (!res.ok) return;
    const { save } = (await res.json()) as { save: GameSave | null };
    if (!save) return;
    await inTx(['meta'], 'readwrite', async (tx) => {
        const row = await readRow(tx, playerId, game);
        // Something newer was saved here meanwhile: the next push settles it.
        if (row && isDirty(row)) return;
        if (row?.rev !== save.rev) await writeRow(tx, playerId, { ...save, game, synced: save.rev, keep: null, mine: row?.mine });
    });
}

/** How long a game waits for the account's copy before it starts from the device's. */
export const OPEN_WAIT_MS = 1_500;

/** The copy a game should start from. `old`: what the game kept by itself before global saves, taken in once. */
export async function openSave(identity: ActiveIdentity, game: string, old: SaveCopy | null, options: SaveOptions & { waitMs?: number } = {}): Promise<DeviceSave | null> {
    const { playerId } = identity;
    if (old) await keepSave(playerId, game, old, null);
    if (identity.kind === 'account') {
        const row = await readSave(playerId, game);
        const ask = (row && isDirty(row) ? pushSave(identity, game, options) : pull(playerId, game, options)).catch(() => undefined);
        await Promise.race([ask, new Promise((r) => setTimeout(r, options.waitMs ?? OPEN_WAIT_MS))]);
    }
    return readSave(playerId, game);
}

/** Everything the account does not have yet: saves made offline, and a guest's after sign-in. */
export async function pushAll(identity: ActiveIdentity, options: SaveOptions = {}): Promise<void> {
    if (identity.kind !== 'account') return;
    const rows = await inTx(['meta'], 'readonly', (tx) => rowsOf(tx, identity.playerId));
    for (const row of rows) if (isDirty(row)) await pushSave(identity, row.game, options);
}

export type SavedGame = Pick<SaveLabel, 'level' | 'score'> & { game: string; at: string };
/** One row of GET /api/player/saves: a save by its label, never its contents. */
export type SaveListItem = SaveLabel & { game: string; rev: string; at: string };

/** "Đang chơi dở": the games a player can go back to, newest first, from this device and the account together. */
export async function unfinishedGames(identity: ActiveIdentity, { fetchImpl = fetch }: SaveOptions = {}): Promise<SavedGame[]> {
    if (identity.ephemeral) return [];
    const rows = await inTx(['meta'], 'readonly', (tx) => rowsOf(tx, identity.playerId)).catch((): DeviceSave[] => []);
    const there: SaveListItem[] =
        identity.kind === 'account'
            ? await fetchImpl('/api/player/saves', { credentials: 'same-origin' })
                  .then((r) => (r.ok ? r.json() : { saves: [] }))
                  .then((d: { saves: SaveListItem[] }) => d.saves)
                  .catch(() => [])
            : [];
    const all = new Map<string, SaveListItem>(there.map((s) => [s.game, s]));
    // The device's copy counts when the account has not received it, or did not answer for that game.
    for (const row of rows) if (isDirty(row) || !all.has(row.game)) all.set(row.game, { ...labelOf(row.state), game: row.game, rev: row.rev, at: row.savedAt });
    return [...all.values()].filter((s) => !s.done).sort((a, b) => b.at.localeCompare(a.at)).map(({ game, level, score, at }) => ({ game, level, score, at }));
}
