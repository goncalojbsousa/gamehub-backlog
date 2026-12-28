/**
 * S12 · small pure helpers for the play page (tester report 17/12/2026).
 * Client-safe: no catalogue import, so any 'use client' file may use them.
 * Tests: tests/player/s12-play-page.test.ts.
 */

import type { Control } from '@/src/lib/catalog/controls';
import { playPath } from '@/src/data/play-path';
import type { TranslationKey } from '@/src/constants/i18n/vi';
import { hasViString } from '@/src/constants/i18n/vi-strings';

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
    return hasViString(key) ? key : 's12.about.other';
}

// ─── Controls of our own games ─────────────────────────────────────────────────────────────────────────────────

/**
 * How each Game9K game is played, read from its code (public/g/*.js), not from
 * its description. Sound: each game has its own switch in its corner.
 */
export const OWN_GAME_PLAY: Readonly<Record<string, { controls: Control[] }>> = {
    'g9k-lat-the': { controls: ['touch', 'mouse'] },
    'g9k-tinh-nham': { controls: ['touch', 'mouse'] },
    'g9k-2048': { controls: ['arrows', 'touch'] },
    'g9k-cham-nhanh': { controls: ['touch', 'mouse'] },
    'g9k-xe-ui-tuyet': { controls: ['wasd', 'arrows', 'space', 'touch'] },
    'g9k-xay-thap': { controls: ['space', 'touch', 'mouse'] },
    'g9k-ban-sao': { controls: ['wasd', 'arrows', 'mouse', 'touch'] },
    'g9k-sudoku': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-o-an-quan': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-co-caro': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-co-vua-3d': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-co-vua-thang-dau': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-me-cung-giang-sinh': { controls: ['arrows', 'touch'] },
    'g9k-xep-bi': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-ran-san-moi': { controls: ['arrows', 'touch'] },
    'g9k-do-min': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-noi-so': { controls: ['touch', 'mouse'] },
    'g9k-dau-phao-tuyet': { controls: ['arrows', 'space', 'touch', 'mouse'] },
    'g9k-gap-chuoi': { controls: ['touch', 'mouse'] },
    'g9k-chip-courier': { controls: ['wasd', 'arrows', 'space', 'touch'] },
    'g9k-chip-taxi-puzzle': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-forest-reveal': { controls: ['touch', 'mouse'] },
    'g9k-grid-reveal': { controls: ['arrows', 'touch', 'mouse'] },
    'g9k-pond-drop': { controls: ['touch', 'mouse', 'space'] },
    'g9k-animal-cell': { controls: ['touch', 'mouse'] },
    'g9k-robot-workshop': { controls: ['touch', 'mouse'] },
    'g9k-leaf-cell': { controls: ['touch', 'mouse', 'space'] },
    'g9k-molecule-lab': { controls: ['touch', 'mouse'] },
    'g9k-nerve-path': { controls: ['touch', 'mouse'] },
    'g9k-heart-beat': { controls: ['touch', 'mouse', 'space'] },
    'g9k-rice-field': { controls: ['touch', 'mouse', 'space'] },
    'g9k-pea-garden': { controls: ['touch', 'mouse'] },
    'g9k-meal-journey': { controls: ['touch', 'mouse'] },
    'g9k-carbon-chain': { controls: ['touch', 'mouse', 'space'] },
    'g9k-immune-team': { controls: ['touch', 'mouse', 'wasd', 'arrows', 'space'] },
    'g9k-organ-tank': { controls: ['wasd', 'arrows', 'space', 'touch'] },
    'g9k-chip-spine-disc': { controls: ['touch', 'mouse'] },
    'g9k-light-city': { controls: ['touch', 'mouse', 'space'] },
    'g9k-chip-tallest-tower': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-cell-patrol': { controls: ['touch', 'mouse', 'wasd', 'arrows', 'space'] },
    'g9k-river-detective': { controls: ['touch', 'mouse', 'space'] },
    'g9k-chip-runner': { controls: ['wasd', 'arrows', 'space', 'touch'] },
    'g9k-command-car': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-fair-slice': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-animal-guess': { controls: ['touch', 'mouse'] },
    'g9k-music-hall': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-winter-bells': { controls: ['touch', 'mouse'] },
    'g9k-english-hunt': { controls: ['touch', 'mouse'] },
    'g9k-earth-pin': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-bridge-builder': { controls: ['touch', 'mouse', 'space'] },
    'g9k-orbit-launch': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-chip-spot-the-mistake': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-green-village': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-hex-gems': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-chip-drill': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-color-lab': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-chip-zoo': { controls: ['touch', 'mouse', 'arrows', 'space'] },
    'g9k-time-train': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-chip-family-tree-18': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-tide-maze': { controls: ['touch', 'mouse', 'wasd', 'arrows', 'space'] },
    'g9k-rice-breeder': { controls: ['touch', 'mouse', 'arrows'] },
    'g9k-chip-garden-design': { controls: ['touch', 'mouse', 'arrows', 'space'] },
};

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

/** Candidate ids behind a `/play/…` segment (lives in the catalogue helpers so the middleware can use it). */
export { idsFromPlayParam } from '@/src/lib/catalog/shared';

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
/**
 * C2 · Only a score worth beating becomes a challenge. A lost round of Cờ caro,
 * Ô ăn quan or Cờ vua scores 0: "beat my 0" is no challenge, so the card
 * offers to share the game instead. Timed games (fewer is better) always can.
 */
export function canChallengeWith(r: { score: number | null; best: number | null }, lowerIsBetter = false): boolean {
    const n = r.best ?? r.score;
    return n !== null && (lowerIsBetter || n > 0);
}

/** The record shown on the card: a best of 0 in a game where more is better is no record yet. */
export function shownBest(best: number | null, lowerIsBetter = false): number | null {
    return best === null || (!lowerIsBetter && best <= 0) ? null : best;
}

/**
 * QA report 2026-12, proposal 2 (Chip hoa tiêu, 19/12/2026): the big centred
 * result card only for a new record; every other round gets the light card at
 * the bottom that leaves the game visible.
 */
export function isBigResult(r: { score: number | null; previousBest: number | null; personalBest: boolean }, lowerIsBetter = false): boolean {
    if (r.score === null || !r.personalBest || r.previousBest === null) return false;
    return lowerIsBetter || r.score !== 0;
}

export function resultLine(r: { score: number | null; best: number | null; previousBest: number | null; personalBest: boolean }, lowerIsBetter = false): ResultLine {
    if (r.score === null) return null;
    if (r.score === 0 && !lowerIsBetter) return { kind: 'zero' };
    if (r.personalBest) return r.previousBest === null ? { kind: 'firstBest' } : { kind: 'overBest', delta: Math.abs(r.score - r.previousBest) };
    if (r.best === null || r.best === r.score) return null;
    const gap = lowerIsBetter ? r.score - r.best : r.best - r.score;
    return gap > 0 ? { kind: 'toBest', gap } : null;
}
