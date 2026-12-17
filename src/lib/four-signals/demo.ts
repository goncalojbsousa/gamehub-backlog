/**
 * "Bốn tín hiệu" · sample progress for screenshots (G9K_TEST_CLOCK=1 and `?demo=<0..4>` only, see
 * ./test-clock.ts). Never served in production.
 */

import { ORBIT_BADGE_READY } from './orbit-badge';
import { QUIZ_DAYS_NEED, SPARKS_PER_DAY, chapterPhase, expansionNeed, fireTarget } from './campaign';
import type { FourSignalsView, Letters, ShipView } from './server';

export function demoView(now: Date, decoded: number): FourSignalsView {
    const t = now.getTime();
    const letters = [0, 1, 2, 3].map((i) => i < decoded) as Letters;
    const live = (n: number) => chapterPhase(n, t) !== 'locked';
    const group: ShipView = {
        kind: 'GROUP',
        groupId: '00000000-0000-4000-8000-000000000001',
        name: 'Lớp 6A thiên văn',
        family: false,
        members: 4,
        fire: { sparks: live(1) ? (letters[0] ? 40 : 23) : 0, target: fireTarget('GROUP', 4), mineToday: 2, perDay: SPARKS_PER_DAY },
        expansion: { steps: live(2) ? (letters[1] ? 3 : 1) : 0, need: expansionNeed('GROUP', 4), parts: { membersExpanded: letters[1] ? 2 : 1, earthOpened: letters[1] ? 2 : 0, groupStages: 0, newMembers: 1 } },
        quiz: { days: live(3) ? (letters[2] ? 5 : 2) : 0, need: QUIZ_DAYS_NEED },
        orbit: ORBIT_BADGE_READY ? (letters[3] ? 1 : 0) : null,
        decoded: letters,
    };
    const personal: ShipView = {
        ...group,
        kind: 'PLAYER',
        groupId: null,
        name: null,
        members: 1,
        fire: { ...group.fire, sparks: Math.min(group.fire.sparks, 9), target: fireTarget('PLAYER', 1) },
        expansion: { ...group.expansion, need: 1, steps: Math.min(1, group.expansion.steps) },
        decoded: [letters[0], false, false, false],
    };
    return { now: now.toISOString(), signedIn: true, personal, groups: [group], letters, orbitReady: ORBIT_BADGE_READY, planPieces: null };
}
