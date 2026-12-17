/**
 * S12 · small pure helpers for the play page (tester report 17/12/2026).
 * Client-safe: no catalogue import, so any 'use client' file may use them.
 * Tests: tests/player/s12-play-page.test.ts.
 */

import type { Control } from '@/src/lib/catalog/controls';
import { playPath } from '@/src/data/own-games';
import { isTranslationKey, type TranslationKey } from '@/src/constants/i18n/vi';

// ─── Description language ─────────────────────────────────────────────────────

/** Letters only Vietnamese uses (with their tone marks), never English. */
const VI_LETTERS = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/gi;

/**
 * True when a description is written in Vietnamese. A publisher's English
 * blurb has no such letter; one stray word ("Pokémon") does not count.
 */
export function looksVietnamese(text: string | null | undefined): boolean {
    if (!text) return false;
    const letters = text.replace(/[^\p{L}]/gu, '').length;
    if (letters === 0) return false;
    const vi = text.match(VI_LETTERS)?.length ?? 0;
    return vi >= 3 && vi / letters >= 0.04;
}

/** The short line shown in place of an English blurb, per category (a general one for any other). */
export function aboutKey(category: string): TranslationKey {
    const key = `s12.about.${category}`;
    return isTranslationKey(key) ? key : 's12.about.other';
}

// ─── Controls and sound of our own games ─────────────────────────────────────

/**
 * How each Game9K game is played, read from its code (public/g/*.js), not from
 * its description. `sound`: the game has a sound switch the page can work.
 */
export const OWN_GAME_PLAY: Readonly<Record<string, { controls: Control[]; sound?: boolean }>> = {
    'g9k-lat-the': { controls: ['touch', 'mouse'] },
    'g9k-tinh-nham': { controls: ['touch', 'mouse'] },
    'g9k-2048': { controls: ['arrows', 'touch'] },
    'g9k-cham-nhanh': { controls: ['touch', 'mouse'] },
    'g9k-xe-ui-tuyet': { controls: ['wasd', 'arrows', 'space', 'touch'], sound: true },
    'g9k-xay-thap': { controls: ['space', 'touch', 'mouse'], sound: true },
    'g9k-ban-sao': { controls: ['wasd', 'arrows', 'mouse', 'touch'], sound: true },
    'g9k-sudoku': { controls: ['arrows', 'touch', 'mouse'], sound: true },
    'g9k-o-an-quan': { controls: ['arrows', 'touch', 'mouse'], sound: true },
    'g9k-co-caro': { controls: ['arrows', 'touch', 'mouse'], sound: true },
    'g9k-xep-bi': { controls: ['arrows', 'touch', 'mouse'], sound: true },
    'g9k-ran-san-moi': { controls: ['arrows', 'touch'], sound: true },
    'g9k-do-min': { controls: ['arrows', 'touch', 'mouse'], sound: true },
    'g9k-noi-so': { controls: ['touch', 'mouse'], sound: true },
    'g9k-dau-phao-tuyet': { controls: ['arrows', 'space', 'touch', 'mouse'], sound: true },
};

/**
 * The sound switch inside a same-origin game frame: the shared one of fx.js
 * (`.fx-sound`, aria-pressed="true" when muted) or Xe ủi tuyết's own.
 * Returns null when the game has none (yet).
 */
export function findSoundSwitch(doc: Document | null | undefined): { button: HTMLElement; muted: boolean } | null {
    if (!doc) return null;
    const fx = doc.querySelector<HTMLElement>('.fx-sound');
    if (fx) return { button: fx, muted: fx.getAttribute('aria-pressed') === 'true' };
    const own = doc.getElementById('sound-toggle');
    if (own) return { button: own, muted: /tắt/i.test(doc.getElementById('sound-toggle-label')?.textContent ?? '') };
    return null;
}

/**
 * "Chơi lại" in one tap: in a same-origin game built on shell.js the end
 * cover's button starts the next round at once. False when there is none
 * (another origin, or a game with its own screens): the caller reloads.
 */
export function startNextRound(doc: Document | null | undefined): boolean {
    const go = doc?.querySelector<HTMLElement>('.cover:not([hidden]) .go');
    if (!go) return false;
    go.click();
    return true;
}

// ─── Readable addresses ──────────────────────────────────────────────────────

/** "Run & Jump Jumbo Runner" → "run-jump-jumbo-runner". */
export function readableSlug(title: string): string {
    return title
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[đĐ]/g, 'd')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60)
        .replace(/-+$/g, '');
}

/**
 * A catalogue id that means nothing to a reader: one word with no hyphen, as
 * GamePix gives ("6z0zgn4rj"), that is not already the title.
 */
function opaqueId(id: string, title: string): boolean {
    if (id.includes('-') || id.startsWith('g9k')) return false;
    const slug = readableSlug(title);
    return slug !== '' && slug !== id && slug.replace(/-/g, '') !== id;
}

/**
 * `/play/…` address of a game, readable when its id is not: `/play/6z0zgn4rj`
 * becomes `/play/run-jump-jumbo-runner-6z0zgn4rj`. The id stays at the end, so
 * a renamed game keeps working, and history and scores keep the id.
 */
export function playHref(id: string, title?: string | null): string {
    if (!title || !opaqueId(id, title)) return playPath(id);
    return `/play/${readableSlug(title)}-${id}`;
}

/** Candidate ids behind a `/play/…` segment: itself, then the id after the last hyphen. */
export function idsFromPlayParam(param: string): string[] {
    const at = param.lastIndexOf('-');
    if (at <= 0 || at === param.length - 1) return [param];
    const tail = param.slice(at + 1);
    return tail.length >= 4 ? [param, tail] : [param];
}

// ─── "Xong lượt?" ────────────────────────────────────────────────────────────

/**
 * The manual "Round over?" button of a game without the SDK. Only once the
 * frame loaded AND the player has reached into it (a click or tap moves focus
 * to the frame): a game that never loaded, or an error page, gets no button.
 */
export function manualRoundReady(input: { available: boolean; loaded: boolean; touched: boolean; resultOpen: boolean; stopped: boolean }): boolean {
    return input.available && input.loaded && input.touched && !input.resultOpen && !input.stopped;
}

// ─── Result card context ─────────────────────────────────────────────────────

/**
 * "Top X% today" from the day's leaderboard of this game: `above` players
 * did better today, `total` played it today (this player included). Null
 * when too few played for the number to mean anything.
 */
export const RANK_MIN_PLAYERS = 5;
export function topPercent(above: number, total: number): number | null {
    if (!Number.isFinite(above) || !Number.isFinite(total) || total < RANK_MIN_PLAYERS || above < 0) return null;
    const rank = Math.min(above + 1, total);
    return Math.max(1, Math.ceil((100 * rank) / total));
}

export type ResultLine =
    | { kind: 'firstBest' }
    | { kind: 'overBest'; delta: number }
    | { kind: 'toBest'; gap: number }
    | { kind: 'zero' }
    | null;

/**
 * The one line under the score: a new record, how far from the record, or a
 * plain nudge for a zero. A zero is never cheered as a record.
 */
export function resultLine(r: { score: number | null; best: number | null; previousBest: number | null; personalBest: boolean }, lowerIsBetter = false): ResultLine {
    if (r.score === null) return null;
    if (r.score === 0 && !lowerIsBetter) return { kind: 'zero' };
    if (r.personalBest) return r.previousBest === null ? { kind: 'firstBest' } : { kind: 'overBest', delta: Math.abs(r.score - r.previousBest) };
    if (r.best === null || r.best === r.score) return null;
    const gap = lowerIsBetter ? r.score - r.best : r.best - r.score;
    return gap > 0 ? { kind: 'toBest', gap } : null;
}
