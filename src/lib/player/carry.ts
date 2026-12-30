/**
 * What moves with the player on sign-in and leaves on sign-out besides identity.ts's own rows: the study
 * notebook, the achievements and the game saves. One download, only then, so no page carries it.
 */
import { dropBook, moveBook } from '@/src/lib/learn/book';
import { dropEarned, moveEarned } from '@/src/lib/achievements/book';
import { dropSent, moveRows } from '@/src/lib/saves/book';
import { pushAll } from '@/src/lib/saves/device';
import type { ActiveIdentity } from './types';

/** Inside the sign-in transaction, when the player's id changes. */
export async function move(tx: IDBTransaction, from: string, to: string): Promise<void> {
    // The notebook's and the achievements' events are in the outbox or already merged on the server.
    await moveBook(tx, from, to);
    await moveEarned(tx, from, to);
    await moveRows(tx, from, to);
}
/** Before the sign-out transaction. Quiet on failure: what was not sent stays on the device. */
export const send = (identity: ActiveIdentity, fetchImpl?: typeof fetch): Promise<void> => pushAll(identity, { fetchImpl }).catch(() => undefined);
/** Inside the sign-out transaction. `all`: the outbox is empty, so the notebook and the achievements go too; a save the account lacks always stays. */
export async function drop(tx: IDBTransaction, playerId: string, all: boolean): Promise<void> {
    if (all) {
        await dropBook(tx, playerId);
        await dropEarned(tx, playerId);
    }
    await dropSent(tx, playerId);
}
