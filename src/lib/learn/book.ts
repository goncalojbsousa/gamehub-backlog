/** The study notebook's row in IndexedDB (`meta`): what identity.ts moves on sign-in and removes on sign-out. */
import { req } from '@/src/lib/player/db';
import { mergeBooks, type NoteBook } from './notes';
import { mergeReviews, type ReviewBook } from './review';

export const notebookKey = (playerId: string): string => `learn:${playerId}`;

/** Inside a transaction that holds `meta`. */
export async function readBook(tx: IDBTransaction, playerId: string): Promise<NoteBook> {
    const row = (await req(tx.objectStore('meta').get(notebookKey(playerId)))) as { value?: NoteBook } | undefined;
    return row?.value ?? {};
}

export async function writeBook(tx: IDBTransaction, playerId: string, book: NoteBook): Promise<void> {
    await req(tx.objectStore('meta').put({ key: notebookKey(playerId), value: book }));
}

/** Beside the notebook: when each note was last looked back at (./review.ts). */
const reviewKey = (playerId: string): string => `review:${playerId}`;

export async function readReviews(tx: IDBTransaction, playerId: string): Promise<ReviewBook> {
    const row = (await req(tx.objectStore('meta').get(reviewKey(playerId)))) as { value?: ReviewBook } | undefined;
    return row?.value ?? {};
}

export async function writeReviews(tx: IDBTransaction, playerId: string, book: ReviewBook): Promise<void> {
    await req(tx.objectStore('meta').put({ key: reviewKey(playerId), value: book }));
}

export async function dropBook(tx: IDBTransaction, playerId: string): Promise<void> {
    await req(tx.objectStore('meta').delete(notebookKey(playerId)));
    await req(tx.objectStore('meta').delete(reviewKey(playerId)));
}

/** Sign-in: the guest's notes join the account's. */
export async function moveBook(tx: IDBTransaction, from: string, to: string): Promise<void> {
    await writeBook(tx, to, mergeBooks(await readBook(tx, to), await readBook(tx, from)));
    await writeReviews(tx, to, mergeReviews(await readReviews(tx, to), await readReviews(tx, from)));
    await dropBook(tx, from);
}
