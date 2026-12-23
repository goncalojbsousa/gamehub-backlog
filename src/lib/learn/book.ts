/** The study notebook's row in IndexedDB (`meta`): what identity.ts moves on sign-in and removes on sign-out. */
import { req } from '@/src/lib/player/db';
import { mergeBooks, type NoteBook } from './notes';

export const notebookKey = (playerId: string): string => `learn:${playerId}`;

/** Inside a transaction that holds `meta`. */
export async function readBook(tx: IDBTransaction, playerId: string): Promise<NoteBook> {
    const row = (await req(tx.objectStore('meta').get(notebookKey(playerId)))) as { value?: NoteBook } | undefined;
    return row?.value ?? {};
}

export async function writeBook(tx: IDBTransaction, playerId: string, book: NoteBook): Promise<void> {
    await req(tx.objectStore('meta').put({ key: notebookKey(playerId), value: book }));
}

export async function dropBook(tx: IDBTransaction, playerId: string): Promise<void> {
    await req(tx.objectStore('meta').delete(notebookKey(playerId)));
}

/** Sign-in: the guest's notes join the account's. */
export async function moveBook(tx: IDBTransaction, from: string, to: string): Promise<void> {
    await writeBook(tx, to, mergeBooks(await readBook(tx, to), await readBook(tx, from)));
    await dropBook(tx, from);
}
