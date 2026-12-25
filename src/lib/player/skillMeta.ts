/**
 * B2 · The six skills and the weekly calendar they are scored on. Client-safe:
 * the page and the API both import it.
 */

import { vnDay } from '@/src/lib/player/ids';

export const SKILLS = ['MEMORY', 'LOGIC', 'REFLEX', 'LANGUAGE', 'MATH', 'CREATIVITY'] as const;
export type Skill = (typeof SKILLS)[number];

export const SKILL_WEEKS = 12;

/**
 * A6 plan text per skill: opens `/search?term=…`, where the plan builder turns
 * it into a 3-stage plan (each needs a skill keyword and 3+ words).
 */
export const SKILL_PLAN_TERMS: Record<Skill, string> = {
    MEMORY: 'luyện ghi nhớ mỗi ngày',
    LOGIC: 'luyện suy luận logic',
    REFLEX: 'luyện phản xạ và tập trung',
    LANGUAGE: 'luyện ngôn ngữ đọc hiểu',
    MATH: 'luyện tính nhẩm nhanh',
    CREATIVITY: 'luyện sáng tạo vẽ đẹp',
};

/** Monday (YYYY-MM-DD, Vietnam calendar) of the week holding `day`. */
export function weekStartOf(day: string): string {
    const d = new Date(`${day}T00:00:00Z`);
    const back = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - back);
    return d.toISOString().slice(0, 10);
}

/** The last `n` week starts, oldest first, ending with this week. */
export function recentWeeks(n = SKILL_WEEKS, now: Date = new Date()): string[] {
    const last = new Date(`${weekStartOf(vnDay(now))}T00:00:00Z`);
    const out: string[] = [];
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date(last);
        d.setUTCDate(d.getUTCDate() - 7 * i);
        out.push(d.toISOString().slice(0, 10));
    }
    return out;
}

export interface SkillSeries {
    skill: Skill;
    /** One per week in `weeks`; null where the week had too little play. */
    points: (number | null)[];
    /** Latest score of the last 4 weeks, or null (then: "play more to see"). */
    latest: number | null;
}

export interface SkillReport {
    weeks: string[];
    skills: SkillSeries[];
    /** Lowest latest score among skills with data; null without any data. */
    weakest: Skill | null;
    /** Up to 3 games for the weakest skill the player has not played. */
    suggestions: { slug: string; title: string; image: string }[];
}

/** Lowest latest score; ties keep SKILLS order. */
export function weakestSkill(series: SkillSeries[]): Skill | null {
    let best: SkillSeries | null = null;
    for (const s of series) {
        if (s.latest == null) continue;
        if (!best || s.latest < (best.latest as number)) best = s;
    }
    return best?.skill ?? null;
}
