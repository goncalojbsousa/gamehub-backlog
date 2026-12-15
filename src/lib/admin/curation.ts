/**
 * E3/E5 · Game review ("Duyệt game") for admins: what may change on a
 * GameCuration row, and the order the queue is shown in. Pure, shared by the
 * API and the tests.
 */
import { z } from 'zod';
import { SKILLS } from '@/src/lib/player/skillMeta';

export const SHELVES = ['FEATURED', 'SHELF', 'TRIAL', 'HIDDEN', 'REMOVED'] as const;
export type Shelf = (typeof SHELVES)[number];
export const AGE_RATINGS = ['ALL', '12+', '16+', '18+'] as const;
export const CURATION_PAGE = 40;

const skill = z.enum(SKILLS).nullable();

export const curationPatchSchema = z
    .object({
        shelf: z.enum(SHELVES),
        ageRating: z.enum(AGE_RATINGS),
        primarySkill: skill,
        secondarySkill: skill,
        panelScore: z.number().int().min(0).max(100).nullable(),
        hiddenReason: z.string().trim().max(200).nullable(),
    })
    .partial()
    .strict()
    .refine((p) => Object.keys(p).length > 0, 'empty patch')
    .refine((p) => !(p.primarySkill && p.secondarySkill && p.primarySkill === p.secondarySkill), 'same skill twice');

export type CurationPatch = z.infer<typeof curationPatchSchema>;

/** Taking a game off the shelf needs a reason a player can be shown. */
export function needsReason(shelf: Shelf | undefined, reason: string | null | undefined): boolean {
    return (shelf === 'HIDDEN' || shelf === 'REMOVED') && !(reason && reason.trim());
}

export interface CurationRow {
    slug: string;
    title: string;
    category: string;
    shelf: string;
    ageRating: string;
    primarySkill: string | null;
    secondarySkill: string | null;
    panelScore: number | null;
    hiddenReason: string | null;
    q: number | null;
    t: number | null;
    sessions: number;
    updatedAt: string;
}

/**
 * Queue order: the most-played games first (they have the evidence to judge),
 * then those never scored by the panel, then by title.
 */
export function sortQueue(rows: CurationRow[]): CurationRow[] {
    return [...rows].sort(
        (a, b) =>
            b.sessions - a.sessions ||
            Number(a.panelScore !== null) - Number(b.panelScore !== null) ||
            a.title.localeCompare(b.title),
    );
}

/** Case- and accent-insensitive match on title or slug. */
export function matchesQuery(row: Pick<CurationRow, 'slug' | 'title'>, query: string): boolean {
    const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/gi, 'd').toLowerCase();
    const q = fold(query.trim());
    return !q || fold(row.title).includes(q) || row.slug.includes(q);
}
