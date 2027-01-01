/**
 * Điểm công sức (docs/nghiep-vu/163 mục 7). Pure: no database, safe in tests and in the browser.
 *
 * Mốc đạt được cho điểm một lần. Điểm cộng tối đa 30 mỗi ngày (UTC). Phần vượt trần được
 * giữ lại và cộng vào ngày sau, không mất. Món mở bằng điểm cần đủ điểm và chưa đổi trước đó.
 */
import type { ItemFacts } from '@/src/lib/chip-items/unlock';

export const DAILY_CAP = 30;

export interface Milestone {
    /** Khoá ổn định, lưu trong bảng EffortPointAward. */
    key: string;
    points: number;
    reached: (f: ItemFacts) => boolean;
}

/** Thứ tự cố định: trần ngày cấp theo thứ tự này. */
export const MILESTONES: readonly Milestone[] = [
    { key: 'games-10', points: 10, reached: (f) => f.gamesPlayed >= 10 },
    { key: 'games-30', points: 15, reached: (f) => f.gamesPlayed >= 30 },
    ...[2, 4, 6, 8].map((level) => ({ key: `level-${level}`, points: 5, reached: (f: ItemFacts) => f.level >= level })),
    ...Array.from({ length: 10 }, (_, i) => i + 1).map((stage) => ({
        key: `stage-${stage}`,
        points: 10,
        reached: (f: ItemFacts) => f.stagesDone >= stage,
    })),
    { key: 'asks-10', points: 15, reached: (f) => f.asksDone >= 10 },
    { key: 'bests-10', points: 15, reached: (f) => f.personalBests >= 10 },
];

/** Món công sức mở bằng điểm (docs/nghiep-vu/163 mục 7.1). Món bán trong Plus không có ở đây. */
export const POINT_ITEMS: Readonly<Record<string, number>> = {
    'bandana-helper': 15,
    'bag-ledger': 30,
    'pal-squirrel': 20,
    'pal-sparrow': 20,
    'home-piggy-bank': 25,
    'home-exercise-mat': 25,
    'group-flag': 25,
};

/** Mốc đạt được nhưng chưa được cấp điểm. */
export function reachedMilestones(f: ItemFacts, awarded: ReadonlySet<string>): Milestone[] {
    return MILESTONES.filter((m) => !awarded.has(m.key) && m.reached(f));
}

/**
 * Chọn mốc nào được cấp hôm nay, theo trần ngày. `earnedToday` là điểm đã cấp trong ngày.
 * Mốc vượt trần không được cấp và vẫn còn chờ ngày sau.
 */
export function allocateDay(reached: readonly Milestone[], earnedToday: number, cap = DAILY_CAP): { award: Milestone[]; deferred: Milestone[] } {
    const award: Milestone[] = [];
    const deferred: Milestone[] = [];
    let room = Math.max(0, cap - earnedToday);
    for (const m of reached) {
        if (m.points <= room) {
            award.push(m);
            room -= m.points;
        } else {
            deferred.push(m);
        }
    }
    return { award, deferred };
}

/** Số dư = điểm đã cấp trừ điểm đã đổi. Không bao giờ âm. */
export function balance(earned: number, spent: number): number {
    return Math.max(0, earned - spent);
}

export type RedeemCheck = { ok: true; price: number } | { ok: false; reason: 'not_point_item' | 'already_owned' | 'not_enough_points' };

/** Có đổi được món này không. Món đã có, món không mở bằng điểm, hay thiếu điểm đều bị từ chối. */
export function canRedeem(itemId: string, owned: ReadonlySet<string>, earned: number, spent: number): RedeemCheck {
    const price = POINT_ITEMS[itemId];
    if (price === undefined) return { ok: false, reason: 'not_point_item' };
    if (owned.has(itemId)) return { ok: false, reason: 'already_owned' };
    if (balance(earned, spent) < price) return { ok: false, reason: 'not_enough_points' };
    return { ok: true, price };
}
