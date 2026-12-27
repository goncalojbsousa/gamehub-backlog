/**
 * What can be baked (docs/nghiep-vu/145-tiem-banh-chip.md). Pure data: each cake is cut to the
 * shape of drawings already in public/brand/, stacked in order when there is more than one.
 */
import { FAMILY, portraitUrl, type FamilyId } from '@/src/components/chip-family/data';
import { PIECES, type PieceId } from '@/src/lib/chip/station';

const items = (name: string) => `/brand/chip-items/${name}.svg`;

export const FLAVORS = ['vani', 'socola', 'dau', 'matcha'] as const;
export type Flavor = (typeof FLAVORS)[number];
export const SIZES = ['small', 'medium', 'large'] as const;
export type Size = (typeof SIZES)[number];

export type Cake = { id: string; art: string[]; flavor: Flavor; cup?: boolean } & (
    | { group: 'family'; member: FamilyId }
    | { group: 'vehicles' | 'dress' | 'cupcakes'; item: string }
    | { group: 'station'; piece: PieceId }
);

const flavor = (i: number): Flavor => FLAVORS[i % FLAVORS.length];

export const CAKES: Cake[] = [
    ...FAMILY.map((m, i): Cake => ({ id: `family-${m.id}`, group: 'family', member: m.id, art: [portraitUrl(m.id)], flavor: flavor(i) })),
    ...['9kship', '9kcar', 'plow'].map((v, i): Cake => ({ id: `vehicle-${v}`, group: 'vehicles', item: v, art: [items(v)], flavor: flavor(i) })),
    ...['hat-builder', 'helmet', 'scarf-winter', 'sunglasses', 'beanie'].map(
        (a, i): Cake => ({ id: `dress-${a}`, group: 'dress', item: a, art: [items('chip-base'), items(a)], flavor: flavor(i + 1) }),
    ),
    ...['backpack', 'goggles', 'headband', 'parka', 'shelf-globe', 'shelf-trophy'].map(
        (a, i): Cake => ({ id: `cup-${a}`, group: 'cupcakes', item: a, art: [items(`${a}-icon`)], flavor: flavor(i), cup: true }),
    ),
    ...PIECES.map((p, i): Cake => ({ id: `station-${p.id}`, group: 'station', piece: p.id, art: [`/brand/chip-station/${p.id}.svg`], flavor: flavor(i) })),
];
