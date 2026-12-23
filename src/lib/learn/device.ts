/**
 * The study notebook on this device: one row per player in the `meta` store of IndexedDB, so a guest has
 * a notebook too and the store's version stays the same. The account's copy is the LEARN_EVENT track
 * events, sent through the outbox like everything else.
 */
import { inTx } from '@/src/lib/player/db';
import type { PlayerApi } from '@/src/context/playerContext';
import { readBook, writeBook } from './book';
import { gameNotes } from './catalog';
import { LEARN_EVENT, mergeBooks, noteKey, type NoteBook } from './notes';

export function readNotebook(playerId: string): Promise<NoteBook> {
    return inTx(['meta'], 'readonly', (tx) => readBook(tx, playerId));
}

/** Adds notes (from the server or a game); the first time a note was met stays. */
export function addToNotebook(playerId: string, notes: NoteBook): Promise<NoteBook> {
    return inTx(['meta'], 'readwrite', async (tx) => {
        const next = mergeBooks(await readBook(tx, playerId), notes);
        await writeBook(tx, playerId, next);
        return next;
    });
}

/**
 * A game said `g9k:learn`. Kept only when the note is in the list Game9K approved for that game, once
 * per player: the event goes out first, so a page closed in between leaves the account complete.
 */
export async function keepNote(player: Pick<PlayerApi, 'identity' | 'record'>, game: string, note: string): Promise<boolean> {
    if (!(await gameNotes(game)).some((n) => n.id === note)) return false;
    const key = noteKey(game, note);
    const id = player.identity;
    if (id && !id.ephemeral && (await readNotebook(id.playerId))[key]) return false;
    const r = await player.record({ kind: 'track', name: LEARN_EVENT, props: { gameSlug: game, note } });
    if (!r) return false;
    // A browser without a device store keeps nothing; the game's own notebook still has it.
    await addToNotebook(r.event.playerId, { [key]: r.event.occurredAt }).catch(() => undefined);
    return true;
}
