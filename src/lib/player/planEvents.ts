/**
 * A6 · Rebuild Game Plan progress from `plan_stage_done` events
 * ({ termKey, term, stage, together? }). Pure, shared with tests.
 */

import { currentStage, type PlanProgress } from '@/src/lib/gamePlanProgress';

const HASH_RE = /^[a-z0-9]{1,16}$/;

export function plansFromEvents(events: Array<{ props: unknown; at: number }>): Array<{ hash: string; progress: PlanProgress }> {
    const by = new Map<string, { term: string; done: Set<number>; together: Set<number>; updated: number }>();
    for (const { props, at } of events) {
        const p = (props ?? {}) as Record<string, unknown>;
        const hash = typeof p.termKey === 'string' ? p.termKey : '';
        const stage = typeof p.stage === 'number' ? p.stage : Number(p.stage);
        if (!HASH_RE.test(hash) || ![1, 2, 3].includes(stage)) continue;
        const entry = by.get(hash) ?? { term: '', done: new Set<number>(), together: new Set<number>(), updated: 0 };
        entry.done.add(stage);
        if (p.together === true) entry.together.add(stage);
        if (!entry.term && typeof p.term === 'string') entry.term = p.term.slice(0, 200);
        entry.updated = Math.max(entry.updated, at);
        by.set(hash, entry);
    }
    return [...by.entries()]
        .map(([hash, e]) => {
            const done = [...e.done].sort();
            const together = [...e.together].sort();
            const progress: PlanProgress = { v: 1, term: e.term, done, current: currentStage(done), updated: e.updated };
            return { hash, progress: together.length ? { ...progress, together } : progress };
        })
        .sort((a, b) => b.progress.updated - a.progress.updated);
}
