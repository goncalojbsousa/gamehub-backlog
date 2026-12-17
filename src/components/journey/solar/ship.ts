/**
 * H4 · H5 · What the solar-system and review pages need to know about a ship, as JSON.
 * Built on the server from `syncGroupJourney` / `syncPlayerJourney` (src/lib/journey/server.ts).
 */

import type { ShipJourney } from '@/src/lib/journey/server';

export interface ShipState {
    kind: 'GROUP' | 'PLAYER';
    /** Group name (members only see it); null for a player's own ship. */
    name: string | null;
    done: number;
    current: number | null;
    waiting: boolean;
    stamps: { stage: number; completedAt: string }[];
}

export function toShipState(j: ShipJourney, name: string | null): ShipState {
    return {
        kind: j.kind,
        name,
        done: j.done,
        current: j.current,
        waiting: j.waiting,
        stamps: j.stamps.map((s) => ({ stage: s.stage, completedAt: s.completedAt.toISOString() })),
    };
}
