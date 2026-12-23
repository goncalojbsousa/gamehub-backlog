/**
 * School subjects a player asks for ("học anh văn", "ôn địa lý"): which games of the selection really teach
 * them, which come nearest when none does, and which are being made (docs/nghiep-vu/100-chip-huong-dan-hoc.md).
 * Ids only, no catalogue: safe for client code.
 */
import { EDUCATION_GAMES } from '@/src/data/education';
import type { Ask } from '@/src/lib/search/ask';

export const SUBJECTS = ['english', 'math', 'physics', 'chemistry', 'biology', 'health', 'geography', 'history', 'coding', 'music', 'astronomy', 'energy'] as const;
export type Subject = (typeof SUBJECTS)[number];

/** English and maths were understood as skills before subjects existed; both words lead to the same subject. */
export function subjectOf(ask: Pick<Ask, 'skill' | 'subject'>): Subject | null {
    if (ask.subject) return ask.subject;
    return ask.skill === 'LANGUAGE' ? 'english' : ask.skill === 'MATH' ? 'math' : null;
}

/** Games being made. One leaves this list by itself the day it is on the shelf (`soonFor`). No dates: none is promised. */
export const COMING_GAMES = {
    english: 'g9k-english-hunt',
    math: 'g9k-fair-slice',
    biology: 'g9k-animal-guess',
    geography: 'g9k-earth-pin',
    history: 'g9k-time-train',
    coding: 'g9k-command-car',
    music: 'g9k-music-hall',
    astronomy: 'g9k-orbit-launch',
    physics: 'g9k-bridge-builder',
    energy: 'g9k-light-city',
} as const satisfies Partial<Record<Subject, string>>;

export const comingGame = (subject: Subject): string | null => (COMING_GAMES as Partial<Record<Subject, string>>)[subject] ?? null;

/** The subject's game still being made, or null: none, or already on the shelf. */
export function soonFor(subject: Subject, onShelf: (id: string) => boolean): string | null {
    const id = comingGame(subject);
    return id && !onShelf(id) ? id : null;
}

/** Games where the player really practises the subject, best first (titles and descriptions read on 23/12/2026). */
const REAL: Partial<Record<Subject, readonly string[]>> = {
    english: ['my-100-first-words', 'picturewords', 'bee-english', 'letter-scramble', 'alphabet-writing-for-kids', 'daily-word-search'],
    // Sums first: the plan's goal is about them; the number puzzles follow.
    math: [...new Set(['g9k-tinh-nham', 'math-battle', 'kobadoo-arithmetic', 'matchstick-math-puzzle', ...EDUCATION_GAMES.math])],
    chemistry: EDUCATION_GAMES.chemistry,
    biology: EDUCATION_GAMES.biology,
    health: EDUCATION_GAMES.health,
    geography: ['flags-maniac', 'kobadoo-flags'],
};

/** When nothing teaches the subject: the nearest games, always shown as "nearest", never as the subject. */
const NEAR: Partial<Record<Subject, readonly string[]>> = {
    physics: ['cut-the-rope', 'cut-the-rope-experiments', 'gravity-merge'],
    history: ['g9k-o-an-quan', 'g9k-co-vua-thang-dau'],
    coding: ['g9k-river-detective', 'g9k-chip-taxi-puzzle', 'g9k-grid-reveal'],
    music: ['jump-in-rhythm-to-the-hit-cat-disco', 'robot-band'],
    astronomy: ['mysolar', 'gravity-merge'],
    energy: ['g9k-leaf-cell', 'g9k-molecule-lab'],
};

/** A game that has reached the shelf leads its subject. */
export function subjectGames(subject: Subject): string[] {
    const coming = comingGame(subject);
    return [...new Set([...(coming ? [coming] : []), ...(REAL[subject] ?? [])])];
}
export const nearGames = (subject: Subject): readonly string[] => NEAR[subject] ?? [];
