/**
 * G7 · When a studio can expect its QA result (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md).
 * An estimate, always shown as one: the queue ahead of the game divided by how
 * many games QA closed per working day lately, next to the 5-working-day
 * commitment. Working days are Mon–Fri, Vietnam time, as workingDaysBetween.
 * Public holidays are not known here, so the estimate can slip over Tết.
 * Pure and client-safe.
 */
import { QA_WORKING_DAYS } from './rules';

const DAY = 86_400_000;
/** Verdicts are counted over this many working days to get QA's pace. */
export const PACE_WINDOW_WORKING_DAYS = 10;
/** The same window in calendar days (two working weeks). */
export const PACE_WINDOW_MS = 14 * DAY;
/** Never assume QA closes fewer than one game a working day: a quiet fortnight is not a forecast. */
export const MIN_PER_DAY = 1;

const vnIndex = (d: Date) => Math.floor((d.getTime() + 7 * 3_600_000) / DAY);
const isWorkday = (index: number) => {
    const dow = new Date(index * DAY).getUTCDay();
    return dow !== 0 && dow !== 6;
};
const isoOf = (index: number) => new Date(index * DAY).toISOString().slice(0, 10);

/** The Vietnam date (YYYY-MM-DD) `n` working days after `from`'s day. */
export function addWorkingDays(from: Date, n: number): string {
    let index = vnIndex(from);
    let left = Math.max(0, Math.floor(n));
    while (left > 0) {
        index++;
        if (isWorkday(index)) left--;
    }
    return isoOf(index);
}

export interface QaEta {
    /** Expected result day (Vietnam date, YYYY-MM-DD). */
    date: string;
    /** The committed day: 5 working days after it was sent. */
    deadline: string;
    /** The queue says later than the commitment. */
    late: boolean;
    /** Games QA will look at before this one. */
    ahead: number;
}

/** QA's pace: games closed per working day over the window, at least MIN_PER_DAY. */
export function qaPace(closedInWindow: number): number {
    return Math.max(MIN_PER_DAY, closedInWindow / PACE_WINDOW_WORKING_DAYS);
}

export function qaEta({ submittedAt, ahead, perDay, now = new Date() }: { submittedAt: Date; ahead: number; perDay: number; now?: Date }): QaEta {
    const rate = Math.max(MIN_PER_DAY, perDay);
    const days = Math.max(1, Math.ceil((Math.max(0, ahead) + 1) / rate));
    const date = addWorkingDays(now, days);
    const deadline = addWorkingDays(submittedAt, QA_WORKING_DAYS);
    return { date, deadline, late: date > deadline, ahead: Math.max(0, ahead) };
}

export interface QueueRow {
    id: string;
    status: string;
    submittedAt: Date;
}

/**
 * How many games are ahead of each one: every game already in QA, then the
 * ones sent earlier. A game in QA has nobody ahead.
 */
export function queueAhead(queue: QueueRow[]): Map<string, number> {
    const inQa = queue.filter((q) => q.status === 'IN_QA').length;
    const waiting = queue.filter((q) => q.status === 'SUBMITTED').sort((a, b) => a.submittedAt.getTime() - b.submittedAt.getTime() || a.id.localeCompare(b.id));
    const out = new Map<string, number>();
    for (const q of queue) if (q.status === 'IN_QA') out.set(q.id, 0);
    waiting.forEach((q, i) => out.set(q.id, inQa + i));
    return out;
}
