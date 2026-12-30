/**
 * What a player has earned: "g9k-2048/tile-512" → the ISO time of the first time. The same shape as the study
 * notebook (src/lib/learn/notes.ts), so two books join with the same `mergeBooks`: nothing is lost and the first time
 * stays. One row per player in the `meta` store of IndexedDB; carry.ts moves it on sign-in and removes it on sign-out.
 */
import { req } from '@/src/lib/player/db';
import { mergeBooks, type NoteBook } from '@/src/lib/learn/notes';

/** TrackEvent of an achievement: { gameSlug, achievement }. No new table; it moves with the player on sign-in. */
export const ACHIEVE_EVENT = 'game_achievement';
export type AchievementBook = NoteBook;

const bookKey = (playerId: string): string => `achieve:${playerId}`;

/** Inside a transaction that holds `meta`. */
export async function readEarned(tx: IDBTransaction, playerId: string): Promise<AchievementBook> {
    const row = (await req(tx.objectStore('meta').get(bookKey(playerId)))) as { value?: AchievementBook } | undefined;
    return row?.value ?? {};
}

export async function writeEarned(tx: IDBTransaction, playerId: string, book: AchievementBook): Promise<void> {
    await req(tx.objectStore('meta').put({ key: bookKey(playerId), value: book }));
}

export async function dropEarned(tx: IDBTransaction, playerId: string): Promise<void> {
    await req(tx.objectStore('meta').delete(bookKey(playerId)));
}

/** Sign-in: what the guest earned joins the account's. */
export async function moveEarned(tx: IDBTransaction, from: string, to: string): Promise<void> {
    await writeEarned(tx, to, mergeBooks(await readEarned(tx, to), await readEarned(tx, from)));
    await dropEarned(tx, from);
}

/** One game's part of the book: achievement id → time. */
export function earnedIn(book: AchievementBook, game: string): Record<string, string> {
    const start = `${game}/`;
    return Object.fromEntries(Object.entries(book).flatMap(([key, at]) => (key.startsWith(start) ? [[key.slice(start.length), at]] : [])));
}
