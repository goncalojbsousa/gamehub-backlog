/**
 * A6 · Game Plan progress in the IndexedDB store `plans`, one row per player
 * and plan (keyPath [playerId, termKey]). commitLink already moves a guest's
 * rows to the account on sign-in.
 */

import { inTx, req, getAllByPlayer } from './db';
import { mergeProgress, validate, type PlanProgress } from '@/src/lib/gamePlanProgress';

interface PlanRow extends PlanProgress {
    playerId: string;
    termKey: string;
}

export async function readPlans(playerId: string): Promise<Array<{ hash: string; progress: PlanProgress }>> {
    const rows = await inTx(['plans'], 'readonly', (tx) => getAllByPlayer<PlanRow>(tx, 'plans', playerId));
    return rows.flatMap((row) => {
        const progress = validate(row);
        return progress ? [{ hash: row.termKey, progress }] : [];
    });
}

/** Merge each record into what is stored (a ✓ is never lost). */
export async function savePlans(playerId: string, records: Array<{ hash: string; progress: PlanProgress }>): Promise<void> {
    if (records.length === 0) return;
    await inTx(['plans'], 'readwrite', async (tx) => {
        const store = tx.objectStore('plans');
        for (const { hash, progress } of records) {
            const stored = validate((await req(store.get([playerId, hash]))) as PlanRow | undefined);
            const next = mergeProgress(stored, progress);
            if (next) await req(store.put({ ...next, playerId, termKey: hash } satisfies PlanRow));
        }
    });
}
