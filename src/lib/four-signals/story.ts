/**
 * "Bốn tín hiệu" · Khối Lạnh, the campaign's story. FICTION, and always marked so: a giant snowball
 * that grows as it rolls (invented: in space there is no ground to roll on) and melts into a comet
 * near the Sun (real: a comet nucleus is a "dirty snowball", Whipple 1950). Film:
 * docs/video/07-phim-60s-bon-tin-hieu.md.
 *
 * Its place is a story picture drawn apart from the Solar System's real JPL coordinates, never
 * mixed into them. The story always ends well: on 17/01 it becomes a comet and flies away,
 * whatever any counter says. Pure; no randomness.
 */

import { chapterStartMs } from './campaign';

export type StoryStage = 'before' | 'rim' | 'drift' | 'rumour' | 'lab' | 'comet';

export interface StoryState {
    stage: StoryStage;
    /** Where the snowball is on the story strip: 1 = beyond Neptune, 0 = at the Sun. */
    distance: number;
    /** Size on the strip (it grows as it rolls in, then shrinks into a comet). */
    size: number;
    /** A comet tail (only once it melts). */
    tail: boolean;
}

const lerp = (a: number, b: number, f: number) => a + (b - a) * Math.min(1, Math.max(0, f));

export function storyState(now: number): StoryState {
    const s1 = chapterStartMs(1);
    const end = chapterStartMs(5);
    if (now < s1) return { stage: 'before', distance: 1, size: 0, tail: false };
    if (now >= end) return { stage: 'comet', distance: 0.12, size: 0.45, tail: true };
    const f = (now - s1) / (end - s1);
    const stage: StoryStage = now < chapterStartMs(2) ? 'rim' : now < chapterStartMs(3) ? 'drift' : now < chapterStartMs(4) ? 'rumour' : 'lab';
    // Drifts in from beyond Neptune to near Jupiter over the four weeks; grows until the lab week.
    return { stage, distance: lerp(1, 0.42, f), size: stage === 'lab' ? 1 : lerp(0.6, 1, f / 0.75), tail: false };
}

/** The story never ends badly: after the campaign it is a comet leaving, whatever happened. */
export const storyEndsWell = (now: number): boolean => now < chapterStartMs(5) || storyState(now).stage === 'comet';
