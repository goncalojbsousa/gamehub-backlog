/**
 * Họ nhà Cún, Chip's family (docs/nghiep-vu/42-ho-nha-cun.md, approved 19/12/2026): ten fixed
 * characters over four generations. Fixed content, nothing stored: no database, no unlock, no
 * reward, every member shows to everyone from the start.
 *
 * Portraits are drawn by tools/brand/chip-fox/make.cjs into public/brand/chip-fox/family/<id>.svg.
 */

export type FamilyId = 'grandpa' | 'grandma' | 'dad' | 'mom' | 'brotherInLaw' | 'sister' | 'chip' | 'brother' | 'niece' | 'nephew';

export interface FamilyMember {
    id: FamilyId;
    gen: 1 | 2 | 3 | 4;
    /** Accent colour: the member's scarf. */
    accent: string;
    /** Centre of the member's circle in the tree drawing (viewBox below). */
    at: [number, number];
}

export const FAMILY: FamilyMember[] = [
    { id: 'grandpa', gen: 1, accent: '#16A34A', at: [340, 110] },
    { id: 'grandma', gen: 1, accent: '#0EA5E9', at: [540, 110] },
    { id: 'dad', gen: 2, accent: '#D97706', at: [440, 300] },
    { id: 'mom', gen: 2, accent: '#EF4444', at: [640, 300] },
    { id: 'brotherInLaw', gen: 3, accent: '#92400E', at: [140, 490] },
    { id: 'sister', gen: 3, accent: '#8B5CF6', at: [340, 490] },
    { id: 'chip', gen: 3, accent: '#2563EB', at: [540, 490] },
    { id: 'brother', gen: 3, accent: '#14B8A6', at: [740, 490] },
    { id: 'niece', gen: 4, accent: '#FB7185', at: [180, 670] },
    { id: 'nephew', gen: 4, accent: '#84CC16', at: [300, 670] },
];

/** Couples (a line between them) and the line down to their children, in the tree's units. */
export const TREE_LINES = [
    'M340 110H540',
    'M440 110V300',
    'M440 300H640',
    'M540 300V400H340V490M540 400V490M540 400H740V490',
    'M140 490H340',
    'M240 490V590H180V670M240 590H300V670',
];
export const TREE_VIEWBOX = '60 30 760 740';

const FILE: Record<FamilyId, string> = {
    grandpa: 'grandpa',
    grandma: 'grandma',
    dad: 'dad',
    mom: 'mom',
    brotherInLaw: 'brother-in-law',
    sister: 'sister',
    chip: 'chip',
    brother: 'brother',
    niece: 'niece',
    nephew: 'nephew',
};

export const portraitUrl = (id: FamilyId) => `/brand/chip-fox/family/${FILE[id]}.svg`;
