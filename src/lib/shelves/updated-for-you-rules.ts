/**
 * Kệ "Có bản mới cho bạn" (docs/nghiep-vu/71-ke-co-ban-moi.md): the rules,
 * as plain functions. Client-safe: no database, no catalogue. The server query
 * (updated-for-you.ts) applies conditions 1–3 in SQL and condition 4 with the
 * catalogue; `qualifies` below is the same rule in TypeScript, used by the
 * tests to check the SQL against it.
 */

import type { PlayComboCategoryId } from '@/src/data/playcombo';

/** At most this many cards on the shelf. */
export const UPDATED_MAX = 8;
/** A new version counts for this long after it went live. */
export const UPDATED_WINDOW_DAYS = 30;
export const UPDATED_WINDOW_MS = UPDATED_WINDOW_DAYS * 86_400_000;
/** Condition 1: really played = at least 2 rounds, or 3 minutes, or a favourite. */
export const REAL_PLAY_ROUNDS = 2;
export const REAL_PLAY_MS = 3 * 60_000;
/** One line of the note on a card. */
export const CARD_NOTE_CHARS = 80;
/** Longest `updateNote` of an own game. */
export const OWN_NOTE_MAX = 120;
/** The server keeps one player's shelf this long. */
export const UPDATED_CACHE_MS = 60_000;

/** One card of the shelf, as /api/player/updated sends it. */
export interface UpdatedCard {
    /** Game id (studio slug "st-…" or own game "g9k-…"). */
    id: string;
    title: string;
    image: string;
    url: string;
    category: PlayComboCategoryId;
    /** The studio's public name; absent for Game9K's own games. */
    studio?: string;
    /** When the new version went live (ISO). */
    liveAt: string;
    /** What changed, in the studio's own words, cut to one line. An own game: its Vietnamese note. */
    note: string;
    /** An own game's English note, for every language but Vietnamese. */
    noteEn?: string;
}

export interface PlayStat {
    rounds: number;
    playMs: number;
    favorite: boolean;
    lastPlayedAt: Date;
}

/** Condition 1. */
export function reallyPlayed(s: Pick<PlayStat, 'rounds' | 'playMs' | 'favorite'>): boolean {
    return s.rounds >= REAL_PLAY_ROUNDS || s.playMs >= REAL_PLAY_MS || s.favorite;
}

export interface UpdateFacts {
    /** Live build (or own game's `updatedOn`). Null: no live version. */
    liveAt: Date | null;
    /** The live build has a change note that passed QA (not build #1, not a rollback). */
    hasNote: boolean;
    /** Newest published devlog of the game, if any. */
    devlogAt: Date | null;
    /** Condition 4: on the shelf, not hidden, right for the player's age. */
    shown: boolean;
}

/** The four conditions of §2, for one player and one game. */
export function qualifies(stat: PlayStat, game: UpdateFacts, now: Date): boolean {
    if (!reallyPlayed(stat)) return false;
    const live = game.liveAt;
    if (!live) return false;
    // Played again since the new version went live: the game leaves the shelf.
    if (live.getTime() <= stat.lastPlayedAt.getTime()) return false;
    if (live.getTime() > now.getTime() || now.getTime() - live.getTime() > UPDATED_WINDOW_MS) return false;
    const devlog = game.devlogAt !== null && game.devlogAt.getTime() > stat.lastPlayedAt.getTime();
    if (!game.hasNote && !devlog) return false;
    return game.shown;
}

/** The note on one line: whitespace folded, cut at a word near 80 characters, with "…". */
export function cardNote(note: string, max: number = CARD_NOTE_CHARS): string {
    const flat = note.replace(/\s+/g, ' ').trim();
    const chars = [...flat];
    if (chars.length <= max) return flat;
    const cut = chars.slice(0, max - 1).join('');
    const space = cut.lastIndexOf(' ');
    return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,.;:–-]+$/, '')}…`;
}

/** Whole days between `iso` and `now` in Vietnam time: 0 today, 1 yesterday. */
export function daysAgo(iso: string, now: Date = new Date()): number {
    const vnDay = (t: number) => Math.floor((t + 7 * 3_600_000) / 86_400_000);
    return Math.max(0, vnDay(now.getTime()) - vnDay(new Date(iso).getTime()));
}

/** Newest first, at most 8. */
export function sortCards<T extends { liveAt: string }>(cards: T[]): T[] {
    return [...cards].sort((a, b) => b.liveAt.localeCompare(a.liveAt)).slice(0, UPDATED_MAX);
}
