/**
 * The study notebook on this device: one row per player in the `meta` store of IndexedDB, so a guest has
 * a notebook too and the store's version stays the same. The account's copy is the LEARN_EVENT track
 * events, sent through the outbox like everything else.
 */
import { inTx } from '@/src/lib/player/db';
import type { PlayerApi } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { readBook, readReviews, writeBook, writeReviews } from './book';
import { gameNotes } from './catalog';
import { LEARN_EVENT, mergeBooks, noteKey, splitKey, type NoteBook } from './notes';
import { REVIEW_EVENT, mergeReviews, type ReviewBook, type ReviewState } from './review';

export function readNotebook(playerId: string): Promise<NoteBook> {
    return inTx(['meta'], 'readonly', (tx) => readBook(tx, playerId));
}

export function readReviewBook(playerId: string): Promise<ReviewBook> {
    return inTx(['meta'], 'readonly', (tx) => readReviews(tx, playerId));
}

export function addToReviews(playerId: string, book: ReviewBook): Promise<ReviewBook> {
    return inTx(['meta'], 'readwrite', async (tx) => {
        const next = mergeReviews(await readReviews(tx, playerId), book);
        await writeReviews(tx, playerId, next);
        return next;
    });
}

/** The account's notebook and its looks back; null when it cannot be read now. */
export async function serverBook(identity: ActiveIdentity): Promise<{ notes: NoteBook; reviews: ReviewBook } | null> {
    // A device the server has not met has nothing there.
    if (identity.kind === 'guest' && !identity.registered) return { notes: {}, reviews: {} };
    try {
        const r = await fetch('/api/player/notes', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' });
        if (!r.ok) return null;
        const body = (await r.json()) as { notes: NoteBook; reviews?: ReviewBook };
        return { notes: body.notes, reviews: body.reviews ?? {} };
    } catch {
        return null;
    }
}

/** The player looked a note over: which box it is in now, nothing about the answer. */
export async function keepReview(player: Pick<PlayerApi, 'identity' | 'record'>, key: string, state: ReviewState): Promise<void> {
    const at = splitKey(key);
    if (!at) return;
    const id = player.identity;
    if (id && !id.ephemeral) await addToReviews(id.playerId, { [key]: state }).catch(() => undefined);
    await player.record({ kind: 'track', name: REVIEW_EVENT, props: { gameSlug: at.game, note: at.note, step: state.step } });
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
