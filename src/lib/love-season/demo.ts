/**
 * "Mùa Giáng Sinh" · sample progress for screenshots (G9K_TEST_CLOCK=1 and `?demo=<0..3>` only, see
 * ./test-clock.ts). Never served in production.
 */

import { QUIZ_DAYS_NEED, SPARKS_PER_DAY, chapterPhase, fireTarget, loveNeed } from './campaign';
import type { Done, SeasonView, ShipView } from './server';

export function demoView(now: Date, count: number): SeasonView {
    const t = now.getTime();
    const done = [0, 1, 2].map((i) => i < count) as Done;
    const live = (n: number) => chapterPhase(n, t) !== 'locked';
    const group: ShipView = {
        kind: 'GROUP',
        groupId: '00000000-0000-4000-8000-000000000001',
        name: 'Nhà bà ngoại',
        family: true,
        members: 5,
        fire: { sparks: live(1) ? (done[0] ? 50 : 23) : 0, target: fireTarget('GROUP', 5), mineToday: 2, perDay: SPARKS_PER_DAY },
        love: { steps: live(2) ? (done[1] ? 3 : 1) : 0, need: loveNeed('GROUP', 5), parts: { membersTriedNew: done[1] ? 1 : 1, playedTogether: done[1] ? 1 : 0, newMembers: done[1] ? 1 : 0 } },
        quiz: { days: live(3) ? (done[2] ? 6 : 2) : 0, need: QUIZ_DAYS_NEED },
        done,
    };
    const personal: ShipView = {
        ...group,
        kind: 'PLAYER',
        groupId: null,
        name: null,
        family: false,
        members: 1,
        fire: { ...group.fire, sparks: Math.min(group.fire.sparks, 9), target: fireTarget('PLAYER', 1) },
        love: { ...group.love, need: 1, steps: Math.min(1, group.love.steps), parts: { membersTriedNew: 1, playedTogether: 0, newMembers: 0 } },
        done: [false, false, false],
    };
    return { now: now.toISOString(), signedIn: true, personal, groups: [group], done, orbitBadge: null };
}
