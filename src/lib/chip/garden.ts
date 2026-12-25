/**
 * Nuôi Chip · đợt 2: vườn chung của nhóm Gia đình và sổ tay (docs/nghiep-vu/45-nuoi-chip.md, mục 5.3, 12.1).
 *
 * Cả nhà nuôi chung một Chip: Chip lớn theo Hành trình của nhóm, và sổ tay ghi ai đã chăm Chip.
 * Pure shaping of the rows the server reads (TrackEvent `chip_care` of the family's members), so the
 * rules are tested without a database:
 * - only the day is shown, never the time (nobody sees when another person plays);
 * - a member who paused sharing in the group is left out entirely;
 * - one line per person, action and day (ten taps are one line);
 * - no ranking, no counts per person, no "who cared most".
 */
import { CARE_ACTIONS, FOODS, type CareAction, type Food } from './care';

/** Days of the diary, today included. */
export const DIARY_DAYS = 7;
/** Lines of the diary at most. */
export const DIARY_MAX = 24;

export interface GardenMemberRow {
    playerId: string;
    nickname: string;
    sharePaused: boolean;
}

export interface GardenEventRow {
    playerId: string;
    /** Vietnam day of the event (YYYY-MM-DD). */
    day: string;
    props: unknown;
}

export interface DiaryLine {
    day: string;
    who: string;
    me: boolean;
    action: CareAction;
    food?: Food;
}

export interface GardenPayload {
    group: { id: string; name: string } | null;
    /** Nicknames of the members who share (the viewer first). */
    members: Array<{ nickname: string; me: boolean }>;
    diary: DiaryLine[];
}

export const EMPTY_GARDEN: GardenPayload = { group: null, members: [], diary: [] };

export function shapeGarden(
    group: { id: string; name: string },
    members: GardenMemberRow[],
    rows: GardenEventRow[],
    me: string
): GardenPayload {
    const shared = members.filter((m) => !m.sharePaused || m.playerId === me);
    const nick = new Map(shared.map((m) => [m.playerId, m.nickname]));
    const seen = new Set<string>();
    const diary: DiaryLine[] = [];
    for (const r of rows) {
        const who = nick.get(r.playerId);
        if (!who) continue;
        const p = (r.props && typeof r.props === 'object' ? r.props : {}) as Record<string, unknown>;
        const action = p.action as CareAction;
        if (!CARE_ACTIONS.includes(action)) continue;
        const key = `${r.day}|${r.playerId}|${action}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const food = action === 'feed' && FOODS.includes(p.food as Food) ? (p.food as Food) : undefined;
        diary.push({ day: r.day, who, me: r.playerId === me, action, ...(food ? { food } : {}) });
        if (diary.length >= DIARY_MAX) break;
    }
    // Newest day first; within a day, a stable order by name (never by how much someone did).
    diary.sort((a, b) => (a.day === b.day ? a.who.localeCompare(b.who) || a.action.localeCompare(b.action) : a.day < b.day ? 1 : -1));
    return {
        group,
        members: [...shared].sort((a, b) => Number(b.playerId === me) - Number(a.playerId === me)).map((m) => ({ nickname: m.nickname, me: m.playerId === me })),
        diary,
    };
}

/** First day of the diary window, from today (YYYY-MM-DD, Vietnam). */
export function diaryStart(today: string): string {
    const t = Date.parse(`${today}T00:00:00Z`) - (DIARY_DAYS - 1) * 86_400_000;
    return new Date(t).toISOString().slice(0, 10);
}
