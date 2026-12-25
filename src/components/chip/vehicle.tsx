import type { ItemDef } from '@/src/lib/chip-items/catalog';
import type { PaintBook } from '@/src/lib/chip-items/paint';
import { ItemArt } from '@/src/components/chip-paint/item-art';

const ART = '/brand/chip-items';

export type VehicleId = '9kship' | '9kcar' | 'plow';

/**
 * The vehicles approved on 19/12/2026 (PR #195, drawn by tools/brand/9kship/ships.cjs): 9KShip,
 * 9KCar and 9KPlow, one picture per paint in public/brand/chip-items/. Every layer of a vehicle
 * shares its crop `box` (units of the 200 × 240 drawing), so the <img> tags stack exactly:
 * parts behind the hull, the vehicle (9KShip shows its build step until the hull is done),
 * parts in front, then the decal at `decal` (centre x, y and size). Keep in step with GARAGE there.
 */
const VEHICLE: Record<VehicleId, { box: [number, number, number, number]; decal: [number, number, number] }> = {
    '9kship': { box: [-6, -8, 212, 236], decal: [44, 176, 15] },
    '9kcar': { box: [8, 54, 184, 172], decal: [134, 146, 16] },
    plow: { box: [2, 54, 200, 172], decal: [66, 162, 15] },
};
/** Parts drawn behind the ship's hull (the rest sit in front). */
const PART_BACK = new Set(['part-legs', 'part-solar', 'part-dish', 'part-sunshade', 'part-heat-shield']);
/** Parts with a layer in front of the hull. */
const PART_FRONT = new Set(['part-legs', 'part-chute', 'part-lamp', 'part-foil', 'part-filter']);

/** File suffix of a paint ("" for the original "Trắng xanh"). */
const paintSuffix = (paint: string | null) => (paint && paint !== 'paint-classic' ? `-${paint.replace('paint-', '')}` : '');

/** `book`: the player's own colours (docs/nghiep-vu/139), on top of the paint in use. */
export function Vehicle({ id, paint, parts, decal, hullBuilt, book }: { id: VehicleId; paint: string | null; parts: ItemDef[]; decal: string | null; hullBuilt: number; book: PaintBook }) {
    const v = VEHICLE[id];
    const [x, y, w, h] = v.box;
    const sx = paintSuffix(paint);
    // While the hull is still being built (stage 1), 9KShip stands in its yard: 25 / 50 / 75 %.
    const building = id === '9kship' && hullBuilt < 4;
    const body = building ? `9kship-build-${Math.max(1, hullBuilt) * 25}${sx}` : `${id}${sx}`;
    const fitted = id === '9kship' && !building ? parts : [];
    const layer = (f: string) => (
        <ItemArt key={f} src={`${ART}/${f}.svg`} book={book} width={w} height={h} decoding="async" className="absolute inset-0 h-full w-full" />
    );
    return (
        <div className="relative mx-auto w-full max-w-[15rem]" style={{ aspectRatio: `${w} / ${h}` }}>
            {fitted.filter((p) => PART_BACK.has(p.id)).map((p) => layer(`${p.id}-back`))}
            {layer(body)}
            {fitted.filter((p) => PART_FRONT.has(p.id)).map((p) => layer(p.id))}
            {decal && !building && (
                <ItemArt
                    src={`${ART}/${decal}-icon.svg`}
                    book={book}
                    width={32}
                    height={32}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${((v.decal[0] - x) / w) * 100}%`, top: `${((v.decal[1] - y) / h) * 100}%`, width: `${(v.decal[2] / w) * 100}%` }}
                />
            )}
        </div>
    );
}
