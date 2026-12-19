/**
 * Own games that pages offer as "start here" links (/me/time, /me/skills,
 * /me/challenges). Only games still on the shelves: a retired game
 * (RETIRED_OWN_GAMES) still opens from an old link but is never suggested
 * (tests/player/own-game-picks.test.ts).
 */

/** /me/time: a short round to start the day's count. */
export const QUICK_GAME = 'g9k-tinh-nham';

/** /me/skills: one game per skill to give an empty chart its first point. Skills with none go to the finder. */
export const SKILL_START_GAME: Readonly<Partial<Record<'MEMORY' | 'LOGIC' | 'REFLEX' | 'LANGUAGE' | 'MATH' | 'CREATIVITY', string>>> = {
    LOGIC: 'g9k-sudoku',
    MATH: 'g9k-tinh-nham',
    REFLEX: 'g9k-xay-thap',
};

/** /me/challenges: own games with a score, so "Thách bạn" shows on their result card. */
export const CHALLENGE_GAMES: readonly string[] = ['g9k-2048', 'g9k-tinh-nham', 'g9k-xay-thap', 'g9k-ban-sao', 'g9k-sudoku', 'g9k-me-cung-giang-sinh'];
