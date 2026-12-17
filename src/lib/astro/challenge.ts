/**
 * A3 · The rules of a "Tự tìm ngày thẳng hàng" challenge (pure; the server and the tests share it).
 * Every parade has one: open from its announcement (9 weeks before), closed two days before the
 * moment, when the answer is published. One guess per group, changeable until then, free.
 */

import type { PlanetId } from '@/src/lib/journey/ephemeris';
import type { AstroEvent } from './events';

const DAY = 86_400_000;
export const CHALLENGE_CLOSE_DAYS = 2;

export interface ChallengeRule {
    planets: PlanetId[];
    opensAt: string;
    deadline: string;
}

export function challengeOf(e: AstroEvent): ChallengeRule | null {
    if (e.kind !== 'parade' || !e.planets) return null;
    return { planets: e.planets, opensAt: e.announceAt, deadline: new Date(Date.parse(e.at) - CHALLENGE_CLOSE_DAYS * DAY).toISOString() };
}

/** The answer leaves the server only once the deadline has passed. */
export const answerVisible = (rule: ChallengeRule, now: Date) => now.getTime() > Date.parse(rule.deadline);
