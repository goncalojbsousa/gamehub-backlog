/**
 * Story chapters: pure rules, safe on the client. After J4 a chapter opens when the
 * group's ship reaches its journey stage (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md
 * mục 10): `done` is the number of stages the ship has completed (its stamps), so the
 * ship is on stage done + 1. A stage whose content is not out never opens a chapter.
 */

import { STORY_CHAPTERS, type StoryChapter } from '@/src/data/story/chapters';
import { stageOf, STAGE_COUNT } from '@/src/lib/journey/stages';

export type { StoryChapter };

/** Reading speed for Vietnamese is about 200 syllables a minute: keep chapters under it. */
export const MAX_CHAPTER_WORDS = 150;
/** Every sentence Chíp says stays short. */
export const MAX_SENTENCE_WORDS = 20;

export function findChapter(n: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    return chapters.find((c) => c.n === n) ?? null;
}

/** The ship (with `done` stamps) has reached the chapter's stage, and the stage is out. */
export function isUnlocked(chapter: StoryChapter, done: number): boolean {
    if (chapter.stage < 1 || chapter.stage > STAGE_COUNT) return false;
    return done + 1 >= chapter.stage && stageOf(chapter.stage).released;
}

/** Chapters the ship has opened, in reading order. */
export function unlockedChapters(done: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter[] {
    return chapters.filter((c) => isUnlocked(c, done));
}

/** The newest opened chapter (every ship is at least on stage 1, so there always is one). */
export function latestChapter(done: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    const open = unlockedChapters(done, chapters);
    return open.length ? open[open.length - 1] : null;
}

/** The first chapter still closed, so the page can say which stage opens it. */
export function nextLockedChapter(done: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    return chapters.find((c) => !isUnlocked(c, done)) ?? null;
}

/** Parse "/story/11": a whole number from 1 to 99, nothing else. */
export function parseChapterNumber(text: string): number | null {
    if (!/^[1-9][0-9]?$/.test(text)) return null;
    return Number(text);
}

/** Put the group's name into Chíp's lines. */
export function fillGroup(text: string, groupName: string): string {
    return text.split('{group}').join(groupName);
}

const words = (text: string) => text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Words (Vietnamese syllables) a reader goes through in a chapter. */
export function chapterWords(chapter: StoryChapter): number {
    return words([...chapter.lines, chapter.closing].join(' '));
}

/** Sentences of a text, split after . ! ? … (a colon keeps the sentence going). */
export function sentences(text: string): string[] {
    return text
        .split(/(?<=[.!?…])\s+/)
        .map((s) => s.trim())
        .filter(Boolean);
}

/** The longest sentence of a text, in words. */
export function longestSentence(text: string): number {
    return Math.max(0, ...sentences(text).map(words));
}
