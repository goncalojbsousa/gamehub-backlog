/**
 * T1 · Story chapters: pure rules, safe on the client. A chapter opens when
 * the group's planet reaches its level (S1 computes "planetLevel"; S3 only
 * reads it). Spec: docs/nghiep-vu/16-mach-truyen.md.
 */

import { STORY_CHAPTERS, type StoryChapter } from '@/src/data/story/chapters';

export type { StoryChapter };

/** Reading speed for Vietnamese is about 200 syllables a minute: keep chapters under it. */
export const MAX_CHAPTER_WORDS = 150;

export function findChapter(n: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    return chapters.find((c) => c.n === n) ?? null;
}

export function isUnlocked(chapter: StoryChapter, level: number): boolean {
    return level >= chapter.level;
}

/** Chapters the planet has opened, in reading order. */
export function unlockedChapters(level: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter[] {
    return chapters.filter((c) => isUnlocked(c, level));
}

/** The newest opened chapter, or null for a planet below every chapter's level. */
export function latestChapter(level: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    const open = unlockedChapters(level, chapters);
    return open.length ? open[open.length - 1] : null;
}

/** The first chapter still closed, so the page can say which level opens it. */
export function nextLockedChapter(level: number, chapters: readonly StoryChapter[] = STORY_CHAPTERS): StoryChapter | null {
    return chapters.find((c) => !isUnlocked(c, level)) ?? null;
}

/** Parse "/story/3": a whole number from 1 to 99, nothing else. */
export function parseChapterNumber(text: string): number | null {
    if (!/^[1-9][0-9]?$/.test(text)) return null;
    return Number(text);
}

/** Put the group's name into Chíp's lines. */
export function fillGroup(text: string, groupName: string): string {
    return text.split('{group}').join(groupName);
}

/** Words (Vietnamese syllables) a reader goes through in a chapter. */
export function chapterWords(chapter: StoryChapter): number {
    return [...chapter.lines, chapter.closing]
        .join(' ')
        .split(/\s+/)
        .filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
