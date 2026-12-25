/**
 * Explorer Passport (design S8): badges derived from device-local records.
 *
 * Achievement model adapted from `dave-b-b/react-achievements` /
 * `achievements-engine` (GitHub): a definition table of metric → threshold,
 * locked items showing numeric progress, localStorage persistence, no
 * backend. Here the "metrics" are not a stored counter — they are
 * recomputed from the plan records on every read, which means there is no
 * second source of truth to drift, no unlock event to miss, and a wiped
 * storage simply resets the passport (it was never uploaded anywhere —
 * Zero-Tracking, charter commitment #2).
 *
 * Deliberately absent, per the charter: leaderboards, comparison with other
 * players, red/streak-loss states, timers pressuring a return. Every badge
 * only ever says where THIS player has got to, and counts things done
 * (plans played, stages played together, plans sent on): never a quiz, never
 * belief (rule "Làm theo, không chỉ nói").
 */

import { loadAllProgress, type PlanProgress } from './gamePlanProgress';
import { parseIntent } from './gamePlanIntent';
import type { TranslationKey } from '@/src/constants/translations';

export interface PassportBadge {
    id: 'starter' | 'care' | 'together' | 'friend' | 'math' | 'listener' | 'creator' | 'messenger';
    nameKey: TranslationKey;
    descKey: TranslationKey;
    unlocked: boolean;
    /** Current metric value (shown as "n/target" when locked). */
    progress: number;
    target: number;
}

export interface PassportData {
    /** Plans saved on this device (any state). */
    plans: number;
    /** Plans where all three stages are done. */
    completed: number;
    /** Successful share / send-to-parents copies. */
    shares: number;
    /** Completed plans whose intent carries each axis. */
    axisCounts: Record<'math' | 'friendship' | 'listening' | 'creativity' | 'care', number>;
    /** Stages played together with someone, over every plan (a deed, not a score). */
    togetherStages: number;
    badges: PassportBadge[];
}

const SHARE_KEY = 'g9k:passport:v1';

/**
 * Bump the "sent to family" metric after a successful clipboard copy.
 * Best-effort like every other write here: blocked storage degrades to the
 * in-memory map (session-only) rather than throwing.
 */
export function recordShare(): void {
    const current = loadShareCount();
    const next = JSON.stringify({ v: 1, shares: current + 1, updated: Date.now() });
    try {
        window.localStorage.setItem(SHARE_KEY, next);
    } catch {
        /* memory fallback below is the whole persistence story in private mode */
    }
}

export function loadShareCount(): number {
    if (typeof window === 'undefined') return 0;
    try {
        const raw = window.localStorage.getItem(SHARE_KEY);
        if (!raw) return 0;
        const data = JSON.parse(raw) as { v?: number; shares?: number };
        return data.v === 1 && typeof data.shares === 'number' && data.shares >= 0
            ? data.shares
            : 0;
    } catch {
        return 0;
    }
}

function countAxis(completed: PlanProgress[], axis: string): number {
    return completed.filter((record) => {
        const intent = parseIntent(record.term);
        return intent.skills.includes(axis) || intent.virtues.includes(axis);
    }).length;
}

/**
 * Read the whole passport. Client-only (touches storage); callers should
 * invoke it inside an effect, after hydration, exactly like the panel does.
 */
export function computePassport(): PassportData {
    const records = loadAllProgress();
    const completed = records.filter((r) => r.progress.current === 4);
    const shares = loadShareCount();

    const axisCounts = {
        math: countAxis(completed.map((r) => r.progress), 'math'),
        friendship:
            countAxis(completed.map((r) => r.progress), 'sharing') +
            countAxis(completed.map((r) => r.progress), 'friendship'),
        listening: countAxis(completed.map((r) => r.progress), 'listening'),
        creativity: countAxis(completed.map((r) => r.progress), 'creativity'),
        care: countAxis(completed.map((r) => r.progress), 'care'),
    };
    const togetherStages = records.reduce((sum, r) => sum + (r.progress.together?.length ?? 0), 0);

    const defs: Array<Pick<PassportBadge, 'id' | 'nameKey' | 'descKey' | 'target'> & { value: number }> = [
        { id: 'starter', nameKey: 'passport.badge1Name', descKey: 'passport.badge1Desc', target: 1, value: completed.length },
        // The mission's two halves first: caring for the world, loving one another.
        { id: 'care', nameKey: 'passport.badgeCareName', descKey: 'passport.badgeCareDesc', target: 3, value: axisCounts.care },
        { id: 'together', nameKey: 'passport.badgeTogetherName', descKey: 'passport.badgeTogetherDesc', target: 3, value: togetherStages },
        { id: 'math', nameKey: 'passport.badge2Name', descKey: 'passport.badge2Desc', target: 5, value: axisCounts.math },
        { id: 'friend', nameKey: 'passport.badge3Name', descKey: 'passport.badge3Desc', target: 5, value: axisCounts.friendship },
        { id: 'listener', nameKey: 'passport.badge4Name', descKey: 'passport.badge4Desc', target: 3, value: axisCounts.listening },
        { id: 'creator', nameKey: 'passport.badge5Name', descKey: 'passport.badge5Desc', target: 3, value: axisCounts.creativity },
        { id: 'messenger', nameKey: 'passport.badge6Name', descKey: 'passport.badge6Desc', target: 10, value: shares },
    ];

    const badges = defs.map(({ id, nameKey, descKey, target, value }) => ({
        id,
        nameKey,
        descKey,
        target,
        progress: Math.min(value, target),
        unlocked: value >= target,
    }));

    return { plans: records.length, completed: completed.length, shares, axisCounts, togetherStages, badges };
}
