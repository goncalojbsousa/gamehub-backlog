/**
 * Doc 80 · How heavy a game is to run, from what Game9K already knows. Server only
 * (it reads the measurements of our own games); the browser gets just `fit` on a card.
 *
 *  - Our own games: measured on a slowed-down phone (tools/perf/own-game-weight.mjs).
 *  - Every other game: "3D" in its name is heavy; else T, the share of real loads within
 *    5 seconds (loadSpeed). T is about loading, not frames per second, so it can put a
 *    game first but never earns the "Chạy mượt" label.
 */
import measured from '@/src/data/own-game-weights.json';
import { isAdWalledGame, type GameFit, type PlayComboGame } from '@/src/data/playcombo';

export type GameWeight = 'light' | 'medium' | 'heavy';

export interface Measured {
    /** Compressed download, kB. */
    kb: number;
    webgl: boolean;
    /** Frames per second while playing, CPU 6× slower and no GPU. */
    fps: number;
    /** Share of frames over 50 ms, %. */
    slow: number;
}

const OWN = measured as Record<string, Measured>;
/** T of a game with fewer than 20 timed loads is 80 (the nightly job's default), so 80 says nothing. */
const FAST_T = 90;
const SLOW_T = 50;

/** 40 fps sits in a gap: two runs on 22/12/2026 gave 44–60 to the games above it and at most 37 to the rest. */
export function measuredWeight(m: Measured): GameWeight {
    if (m.webgl) return 'heavy';
    return m.fps >= 40 && m.slow <= 2 ? 'light' : 'medium';
}

export function gameWeight(game: Pick<PlayComboGame, 'id' | 'title' | 'url'>, speed: Record<string, number>): GameWeight {
    const own = OWN[game.id];
    if (own) return measuredWeight(own);
    if (/\b3d\b/i.test(game.title)) return 'heavy';
    const t = speed[game.id];
    if (t === undefined) return 'medium';
    if (t < SLOW_T) return 'heavy';
    // HTMLGames games stay below every other one (owner 18/12/2026), so they never go first.
    return t >= FAST_T && !isAdWalledGame(game) ? 'light' : 'medium';
}

/** What the browser is told: nothing for a medium or heavy game. */
export function fitOf(game: Pick<PlayComboGame, 'id' | 'title' | 'url'>, speed: Record<string, number>): GameFit | undefined {
    if (gameWeight(game, speed) !== 'light') return undefined;
    return OWN[game.id] ? 'smooth' : 'light';
}

/** Adds `fit` to the light games of a list: `games.map(withFit(speed))`. */
export const withFit =
    (speed: Record<string, number>) =>
    (game: PlayComboGame): PlayComboGame => {
        const fit = fitOf(game, speed);
        return fit ? { ...game, fit } : game;
    };
