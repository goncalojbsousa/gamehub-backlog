/**
 * The tables of the wiki page world/eighteen-generations, from the names the game "Chip tập gọi tên gia phả 18 đời" uses:
 * public/g/chip-family-tree-18/generations.js is the one place to change a name (doc 119). Server only, as all of the wiki.
 */
import familyGens from '@/public/g/chip-family-tree-18/generations.js';

interface Generation {
    /** Steps from yourself: 9 (tị tổ) to -9 (nhĩ tôn). */
    n: number;
    hv: string;
    han: string;
    /** Characters one by one where `han` writes two people together. */
    hans?: string[];
    day?: string[];
    north?: string;
    south?: string;
}
const { GENS, of } = familyGens as unknown as { GENS: Generation[]; of(n: number): Generation };

const step = (n: number): string => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
const row = (...cells: string[]): string => `| ${cells.join(' | ')} |`;
const everyday = (g: Generation): string => (g.day ?? []).join(', ');
const side = (above: boolean): Generation[] => GENS.filter((g) => (above ? g.n > 0 : g.n < 0));

/** "great-grandparent", "3 × great-grandchild". */
function english(n: number): string {
    const [one, two] = n > 0 ? ['parent', 'grandparent'] : ['child', 'grandchild'];
    const greats = Math.abs(n) - 2;
    return greats < 0 ? one : greats < 3 ? `${'great-'.repeat(greats)}${two}` : `${greats} × great-${two}`;
}

/** Nine generations above or below, farthest above first. */
export const generationsVi = (above: boolean): string =>
    [row('Đời', 'Tên thường gọi', 'Tên Hán Việt', 'Chữ Hán'), '| ---: | --- | --- | --- |', ...side(above).map((g) => row(step(g.n), everyday(g), g.hv, (g.hans ?? [g.han]).join(', ')))].join('\n');

export const generationsEn = (above: boolean): string =>
    [
        row('Step', 'English', 'Today', 'Old name'),
        '| ---: | --- | --- | --- |',
        ...side(above).map((g) => row(step(g.n), english(g.n), everyday(g), g.hv.split(', ').map((name, i) => `${name} ${(g.hans ?? [g.han])[i]}`).join(', '))),
    ].join('\n');

/** The North's and the South's word for one generation. */
export const north = (n: number): string => of(n).north!;
export const south = (n: number): string => of(n).south!;
