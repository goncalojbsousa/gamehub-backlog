'use client';

/**
 * A6 · Keeps Game Plan progress in step: fills the in-tab cache from
 * IndexedDB (and, for a signed-in player, from the server), moves records of
 * the old localStorage version once, and for every new ✓ saves it and sends a
 * `plan_stage_done` track event. Renders nothing.
 */

import { useEffect } from 'react';
import { useOptionalPlayer } from '@/src/context/playerContext';
import {
    PLAN_EVENT,
    hydrateProgress,
    loadProgress,
    resetProgressCache,
    takeLegacyRecords,
    validate,
    type PlanEventDetail,
    type PlanProgress,
} from '@/src/lib/gamePlanProgress';
import { readPlans, savePlans } from '@/src/lib/player/plans';

type Recorder = NonNullable<ReturnType<typeof useOptionalPlayer>>['record'];

function sendStage(record: Recorder | undefined, hash: string, term: string, stage: number, together = false) {
    const props = { termKey: hash, term: term.slice(0, 200), stage, ...(together ? { together: true } : {}) };
    void record?.({ kind: 'track', name: 'plan_stage_done', props });
}

export function PlanSync() {
    const player = useOptionalPlayer();
    const identity = player?.identity ?? null;
    const record = player?.record;
    const playerId = identity?.playerId ?? null;
    const kind = identity?.kind ?? null;
    const durable = identity ? !identity.ephemeral : false;

    // Load this player's plans whenever the player on the device changes.
    useEffect(() => {
        if (!playerId) return;
        let cancelled = false;
        resetProgressCache();
        void (async () => {
            try {
                const legacy = takeLegacyRecords();
                if (legacy.length && durable) await savePlans(playerId, legacy);
                const stored = durable ? await readPlans(playerId) : [];
                if (cancelled) return;
                hydrateProgress([...stored, ...legacy]);
                // Marks made before A6 never reached the server: send them once.
                for (const { hash, progress } of legacy) for (const stage of progress.done) sendStage(record, hash, progress.term, stage, !!progress.together?.includes(stage));

                if (kind === 'account') {
                    const res = await fetch('/api/player/plans', { credentials: 'same-origin', cache: 'no-store' });
                    if (!res.ok || cancelled) return;
                    const body = (await res.json()) as { plans?: Array<{ hash: string; progress: Partial<PlanProgress> }> };
                    const remote = (body.plans ?? []).flatMap((p) => {
                        const progress = validate(p.progress);
                        return progress && typeof p.hash === 'string' ? [{ hash: p.hash, progress }] : [];
                    });
                    const changed = hydrateProgress(remote);
                    if (changed.length && durable) {
                        await savePlans(
                            playerId,
                            changed.flatMap((hash) => {
                                const progress = loadProgress(hash);
                                return progress ? [{ hash, progress }] : [];
                            })
                        );
                    }
                }
            } catch {
                /* progress stays in the tab; nothing else depends on it */
            }
        })();
        return () => {
            cancelled = true;
        };
        // `record` changes identity with the provider; reading it late is fine.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [playerId, kind, durable]);

    // Every new ✓: keep it and tell the server.
    useEffect(() => {
        if (!playerId) return;
        const onEvent = (event: Event) => {
            const detail = (event as CustomEvent<PlanEventDetail>).detail;
            if (!detail?.hash || !detail.stage) return;
            const progress = loadProgress(detail.hash);
            if (!progress) return;
            if (durable) void savePlans(playerId, [{ hash: detail.hash, progress }]).catch(() => undefined);
            sendStage(record, detail.hash, progress.term, detail.stage, !!detail.together);
        };
        window.addEventListener(PLAN_EVENT, onEvent);
        return () => window.removeEventListener(PLAN_EVENT, onEvent);
    }, [playerId, durable, record]);

    return null;
}
