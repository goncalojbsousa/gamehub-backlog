/**
 * Achievements on this device, by the study notebook's path (src/lib/learn/device.ts): the book is in IndexedDB, so a
 * guest has one too; the account's copy is the ACHIEVE_EVENT track events, sent through the outbox like everything else.
 */
import { inTx } from '@/src/lib/player/db';
import type { PlayerApi } from '@/src/context/playerContext';
import { authHeaders } from '@/src/lib/player/sync';
import type { ActiveIdentity } from '@/src/lib/player/types';
import { mergeBooks, noteKey } from '@/src/lib/learn/notes';
import { ACHIEVE_EVENT, readEarned, writeEarned, type AchievementBook } from './book';

export function readAchievements(playerId: string): Promise<AchievementBook> {
    return inTx(['meta'], 'readonly', (tx) => readEarned(tx, playerId));
}

export function addAchievements(playerId: string, more: AchievementBook): Promise<AchievementBook> {
    return inTx(['meta'], 'readwrite', async (tx) => {
        const next = mergeBooks(await readEarned(tx, playerId), more);
        await writeEarned(tx, playerId, next);
        return next;
    });
}

async function accountBook(identity: ActiveIdentity): Promise<AchievementBook | null> {
    try {
        const r = await fetch('/api/player/achievements', { headers: authHeaders(identity), credentials: 'same-origin', cache: 'no-store' });
        return r.ok ? ((await r.json()) as { achievements: AchievementBook }).achievements : null;
    } catch {
        return null;
    }
}

/**
 * The player's book: this device's at once, then for an account both joined (and kept here). A guest exists on one
 * device only, so nothing is asked of the server for one.
 */
export async function openBook(identity: ActiveIdentity, show: (book: AchievementBook) => void): Promise<void> {
    if (identity.ephemeral) return show({});
    const here = await readAchievements(identity.playerId).catch((): AchievementBook => ({}));
    show(here);
    if (identity.kind !== 'account') return;
    const there = await accountBook(identity);
    if (!there || !Object.keys(there).some((key) => !here[key] || there[key] < here[key])) return;
    show(await addAchievements(identity.playerId, there).catch(() => mergeBooks(here, there)));
}

/**
 * A game said `g9k:achieve`. Kept only when the id is in that game's set (`known`), once per player: the event goes out
 * first, so a page closed in between leaves the account complete. Answers when it was earned, or null if it was not new.
 */
export async function keepAchievement(player: Pick<PlayerApi, 'identity' | 'record'>, game: string, id: string, known: readonly { id: string }[]): Promise<string | null> {
    if (!known.some((a) => a.id === id)) return null;
    const key = noteKey(game, id);
    const me = player.identity;
    if (me && !me.ephemeral && (await readAchievements(me.playerId).catch((): AchievementBook => ({})))[key]) return null;
    const r = await player.record({ kind: 'track', name: ACHIEVE_EVENT, props: { gameSlug: game, achievement: id } });
    if (!r) return null;
    const at = r.event.occurredAt;
    // The game may speak before the player is known: whether it was new is settled here, with the write. A browser
    // without a device store keeps nothing, and still tells the player.
    const had = await inTx(['meta'], 'readwrite', async (tx) => {
        const book = await readEarned(tx, r.event.playerId);
        await writeEarned(tx, r.event.playerId, mergeBooks(book, { [key]: at }));
        return key in book;
    }).catch(() => false);
    return had ? null : at;
}
