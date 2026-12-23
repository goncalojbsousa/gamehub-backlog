/**
 * A3 · The rules of a "Tự tìm ngày thẳng hàng" challenge (pure; the server and the tests share it).
 * Every parade has one: open from its announcement (9 weeks before its week), closed two days before
 * its week starts, when the answer is published. One guess per group, changeable until then, free.
 *
 * Until the deadline only the week is public (owner 23/12/2026, V-15): `publicEvent` is what leaves the
 * server. The opening and the deadline are counted from the Monday of that week, never from the moment.
 */

import type { PlanetId } from '@/src/lib/journey/ephemeris';
import { publicId, vnWeekStart, type AstroEvent } from './events';

const DAY = 86_400_000;
export const CHALLENGE_CLOSE_DAYS = 2;

export interface ChallengeRule {
    planets: PlanetId[];
    opensAt: string;
    deadline: string;
}

export function challengeOf(e: AstroEvent): ChallengeRule | null {
    if (e.kind !== 'parade' || !e.planets) return null;
    return { planets: e.planets, opensAt: e.announceAt, deadline: new Date(vnWeekStart(e.at) - CHALLENGE_CLOSE_DAYS * DAY).toISOString() };
}

/** The answer leaves the server only once the deadline has passed. */
export const answerVisible = (rule: ChallengeRule, now: Date) => now.getTime() > Date.parse(rule.deadline);

/** An event as players may know it now: a parade still being guessed keeps its day, its hour and its width to itself. */
export function publicEvent(e: AstroEvent, now: Date): AstroEvent {
    const id = publicId(e);
    const rule = challengeOf(e);
    if (!rule || answerVisible(rule, now)) return id === e.id ? e : { ...e, id };
    const monday = vnWeekStart(e.at);
    const { spread: _spread, ...rest } = e;
    void _spread;
    const day = (n: number) => new Date(monday + n * DAY + 7 * 3_600_000).toISOString().slice(0, 10);
    return { ...rest, id, at: new Date(monday).toISOString(), week: { from: day(0), to: day(6) } };
}

/** A list for a page, in the order of what is public: the place in the list must not tell the day either. */
export const publicEvents = (list: readonly AstroEvent[], now: Date): AstroEvent[] =>
    list.map((e) => publicEvent(e, now)).sort((x, y) => Date.parse(x.at) - Date.parse(y.at));

/**
 * The guess the server takes: near the challenge's window. The database allows up to 60 days after the
 * answer; the edge of that range would tell the answer, so this one is counted from the week.
 */
export function guessInRange(e: AstroEvent, rule: ChallengeRule, guessAt: Date): boolean {
    const t = guessAt.getTime();
    return t >= Date.parse(rule.opensAt) - 45 * DAY && t <= vnWeekStart(e.at) + 60 * DAY;
}
