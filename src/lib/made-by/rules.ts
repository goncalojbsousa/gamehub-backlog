/**
 * Doc 115 · "Ai làm game này": for each part of a game, whether people made it, people with AI help, or
 * AI with people choosing and fixing. A statement, never a score: nothing here ranks or hides a game.
 * Client-safe.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';

export const PARTS = ['art', 'audio', 'text', 'voice', 'code'] as const;
export type Part = (typeof PARTS)[number];
/** In the order the game page lists them. */
export const LEVELS = ['HUMAN', 'ASSISTED', 'AI'] as const;
/** NONE: the game has no such part. Every game has pictures and code. */
export type Level = (typeof LEVELS)[number] | 'NONE';
export const levelsFor = (part: Part): readonly Level[] => (part === 'art' || part === 'code' ? LEVELS : [...LEVELS, 'NONE']);

const level = z.enum(LEVELS);
const levelOrNone = z.enum([...LEVELS, 'NONE']);
const shape = { art: level, audio: levelOrNone, text: levelOrNone, voice: levelOrNone, code: level };

/** What a studio sends: all five parts. */
export const madeBySchema = z.object(shape).strict();
export type MadeBy = z.infer<typeof madeBySchema>;
/** What a game carries: a part left out is "Chưa khai báo". */
export const madeByPartSchema = madeBySchema.partial().refine((m) => PARTS.some((p) => m[p]), 'empty');
export type MadeByParts = Partial<MadeBy>;

/** Stored JSON → declaration, or null when nothing usable is there. */
export function parseMadeBy(value: unknown): MadeByParts | null {
    const r = madeByPartSchema.safeParse(value);
    return r.success ? r.data : null;
}

export const isComplete = (m: MadeByParts): m is MadeBy => PARTS.every((p) => m[p]);
export const sameMadeBy = (a: MadeByParts | null, b: MadeByParts | null) => PARTS.every((p) => a?.[p] === b?.[p]);

/** The rights declaration's one-word answer (declaration.ai), worked out so a studio is not asked twice. */
export function aiUseOf(m: MadeByParts): 'NONE' | 'ASSISTED' | 'MOSTLY' {
    const present = PARTS.filter((p) => m[p] && m[p] !== 'NONE');
    const ai = present.filter((p) => m[p] === 'AI').length;
    if (ai * 2 > present.length) return 'MOSTLY';
    return present.some((p) => m[p] !== 'HUMAN') ? 'ASSISTED' : 'NONE';
}

/** Parts by level for the game page; `missing` were not declared. Parts the game does not have are left out. */
export function grouped(m: MadeByParts): { groups: { level: (typeof LEVELS)[number]; parts: Part[] }[]; missing: Part[] } {
    return {
        groups: LEVELS.map((level) => ({ level, parts: PARTS.filter((p) => m[p] === level) })).filter((g) => g.parts.length),
        missing: PARTS.filter((p) => !m[p]),
    };
}

/** What the page may say about a game. */
export type MadeByView = { state: 'undeclared' } | { state: 'pending' } | { state: 'confirmed'; madeBy: MadeByParts };

/** PUT /api/admin/curation/{slug}/made-by. `madeBy` is what the admin has on screen. */
export const madeByReviewSchema = z.object({ madeBy: madeByPartSchema.nullable(), confirmed: z.boolean() }).strict();

export type ReviewError = 'not_declarable' | 'changed' | 'nothing_declared';
/**
 * What an admin may do. A Game9K game is declared here, so any answer is saved. A studio's answers are
 * the studio's: the admin confirms them or takes the confirmation back, and only the ones on screen.
 * Other games have nobody to declare for them.
 */
export function reviewMadeBy(kind: 'own' | 'studio' | 'other', stored: MadeByParts | null, seen: MadeByParts | null, confirmed: boolean): { ok: true } | { ok: false; error: ReviewError } {
    if (kind === 'other') return { ok: false, error: 'not_declarable' };
    if (confirmed && !seen) return { ok: false, error: 'nothing_declared' };
    if (kind === 'studio' && !sameMadeBy(stored, seen)) return { ok: false, error: 'changed' };
    return { ok: true };
}
