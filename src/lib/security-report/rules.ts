/** The form on /security (docs/nghiep-vu/126-bounty-game9k.md). Client-safe: limits and reading only. */

/** Longest value of each field, in characters. */
export const REPORT_MAX = { description: 5000, steps: 5000, address: 500, email: 254, credit: 80 } as const;
export const DESCRIPTION_MIN = 10;
/**
 * Hidden field only a bot fills. The name means nothing on purpose: browsers and password managers
 * filled an earlier trap called "website" for real players (src/app/api/feedback/route.ts).
 */
export const TRAP = 'g9k_leave_empty';

export type SecurityReport = Record<keyof typeof REPORT_MAX, string>;

export const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]{2,}$/;
const MULTILINE = new Set(['description', 'steps']);

/** The report, trimmed and free of control characters; or the names of the fields to fix. */
export function parseReport(body: unknown): SecurityReport | { bad: (keyof SecurityReport)[] } {
    const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
    const bad: (keyof SecurityReport)[] = [];
    const report = {} as SecurityReport;
    for (const key of Object.keys(REPORT_MAX) as (keyof SecurityReport)[]) {
        const raw = input[key] ?? '';
        if (typeof raw !== 'string') {
            bad.push(key);
            continue;
        }
        const clean = raw.replace(/\r\n?/g, '\n').replace(MULTILINE.has(key) ? /[^\P{Cc}\n\t]/gu : /\p{Cc}+/gu, MULTILINE.has(key) ? '' : ' ').trim();
        report[key] = clean;
        if (clean.length > REPORT_MAX[key]) bad.push(key);
    }
    if (!bad.includes('description') && report.description.length < DESCRIPTION_MIN) bad.push('description');
    if (report.email && !bad.includes('email') && !EMAIL.test(report.email)) bad.push('email');
    return bad.length ? { bad } : report;
}
