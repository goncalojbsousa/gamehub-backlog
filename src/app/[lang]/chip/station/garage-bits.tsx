'use client';

/** The two lines of a piece's card that use the Garage's words, in their own chunk: the page loads without the Garage's catalogue of names. */
import { garageItemsAt, type PieceDef, type StationFacts } from '@/src/lib/chip/station';
import { conditionText } from '../garage/condition';
import { fill, useGarageCopy } from '../garage/copy';

export function Mark({ p, facts }: { p: PieceDef; facts: StationFacts }) {
    const g = useGarageCopy();
    return <>{conditionText(g, { id: p.id, kind: 'display', unlock: p.mark }, facts)}</>;
}

export function GarageItems({ p, text }: { p: PieceDef; text: string }) {
    const g = useGarageCopy();
    const items = garageItemsAt(p.mark).map((id) => g.items[id]?.name ?? id);
    return items.length ? <p>{fill(text, { items: items.join(', ') })}</p> : null;
}
