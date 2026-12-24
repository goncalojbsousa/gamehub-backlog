/**
 * One game frame talking to the saves: g9k:load, g9k:save and g9k:restore come in, g9k:loaded goes back to
 * that frame. The game's slug comes from the page, never from the message, so a game reaches its own save only.
 */
import type { ActiveIdentity } from '@/src/lib/player/types';
import type { SdkMessage } from '@/src/lib/player/playSession';
import { labelOf, wentApart, type SaveCopy, type SaveLabel } from './rules';
import { OPEN_WAIT_MS, keepSave, openSave, pushSave, restoreSave, type SaveOptions } from './device';

export type SaveMessage = Extract<SdkMessage, { type: 'load' | 'save' | 'restore' }>;
/** kept: false → this page cannot keep anything (no IndexedDB): the SDK uses the game's own storage. */
export interface LoadedReply {
    type: 'g9k:loaded';
    kept: boolean;
    state: string | null;
    previous: boolean;
    /** This visit starts a new round (a challenge, the daily card): the SDK sets the unfinished one aside. */
    fresh?: boolean;
    /** Still reading, or the player is choosing: the game goes on waiting. */
    wait?: true;
}
/** One side of "Tiếp tục ở máy này hay máy kia?". */
export type SaveSide = SaveLabel & { at: string };
export interface LinkOptions extends SaveOptions {
    waitMs?: number;
    fresh?: boolean;
    ask?: (here: SaveSide, there: SaveSide) => Promise<'here' | 'there'>;
}

/** While playing, the account's copy is refreshed at most this often; a restart and leaving send at once. */
export const PUSH_EVERY_MS = 30_000;
/** The SDK gives up after 6 seconds without a word (ANSWER_MS in public/g/g9k.js). */
const STILL_HERE_MS = 2_500;
const side = (c: SaveCopy): SaveSide => ({ ...labelOf(c.state), at: c.savedAt });

export function createSaveLink(game: string, identity: () => Promise<ActiveIdentity>, reply: (message: LoadedReply) => void, options: LinkOptions = {}) {
    /** rev this frame continues from. */
    let base: string | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let queue: Promise<void> = Promise.resolve();

    async function send(keepalive: boolean) {
        if (timer) clearTimeout(timer);
        timer = null;
        await pushSave(await identity(), game, { ...options, keepalive });
    }
    async function handle(message: SaveMessage) {
        const id = await identity();
        const say = (row: { state: string; previous: unknown } | null) => reply({ type: 'g9k:loaded', kept: !id.ephemeral, state: row?.state ?? null, previous: Boolean(row?.previous), ...(options.fresh ? { fresh: true } : {}) });
        if (id.ephemeral) return message.type === 'save' ? undefined : say(null);
        if (message.type === 'load') {
            const old = message.old && { ...message.old, rev: crypto.randomUUID() };
            let row = await openSave(id, game, old, options);
            // Asked before the game starts, once: the answer is a new save on top, so no machine asks again.
            const here = row && options.ask && !options.fresh ? wentApart(row, row.mine) : null;
            if (row?.previous && here) {
                const still = setInterval(() => reply({ type: 'g9k:loaded', kept: true, state: null, previous: false, wait: true }), STILL_HERE_MS);
                const [mine, other] = here === 'current' ? [row, row.previous] : [row.previous, row];
                const pick = await options.ask!(side(mine), side(other)).finally(() => clearInterval(still));
                const now = new Date().toISOString();
                row = (pick === 'here') === (here === 'current')
                    ? (await keepSave(id.playerId, game, { rev: crypto.randomUUID(), state: row.state, progress: row.progress, savedAt: now }, row.rev)).row
                    : await restoreSave(id.playerId, game, now);
                void send(false);
            }
            base = row?.rev ?? null;
            return say(row);
        }
        // The run about to be set aside reaches the account first, so another machine can bring it back too.
        if (message.type === 'restore' || message.restart) await Promise.race([send(false), new Promise((r) => setTimeout(r, options.waitMs ?? OPEN_WAIT_MS))]);
        if (message.type === 'restore') {
            const row = await restoreSave(id.playerId, game, new Date().toISOString());
            if (row) base = row.rev;
            say(row);
        } else {
            const copy = { rev: crypto.randomUUID(), state: message.state, progress: message.progress, savedAt: new Date().toISOString() };
            const { row, won } = await keepSave(id.playerId, game, copy, base, message.restart);
            if (won || row.state === copy.state) base = row.rev;
        }
        if (id.kind !== 'account') return;
        const hidden = typeof document !== 'undefined' && document.visibilityState === 'hidden';
        if (hidden || message.type === 'restore' || message.restart) void send(hidden);
        else timer ??= setTimeout(() => void send(false), PUSH_EVERY_MS);
    }
    return {
        /** In the order they came. A failure (storage full) loses that save only. */
        handle: (message: SaveMessage) => (queue = queue.then(() => handle(message)).catch(() => (message.type === 'save' ? undefined : reply({ type: 'g9k:loaded', kept: false, state: null, previous: false })))),
        /** The page is hidden or the player goes elsewhere: send what is waiting. */
        leave: () => queue.then(() => send(true)).catch(() => undefined),
    };
}
export type SaveLink = ReturnType<typeof createSaveLink>;
