/** E2 · Client-safe catalogue helpers. */
export const CATALOG_TAG = 'catalog';
export const STUDIO_SLUG_RE = /^st-[a-z0-9]{8}$/;
export const TRIAL_DAYS = 14;
export const TRIAL_EXTEND_DAYS = 30;

/** Candidate ids behind a `/play/…` segment: itself, then the id after the last hyphen. */
export function idsFromPlayParam(param: string): string[] {
    const at = param.lastIndexOf('-');
    if (at <= 0 || at === param.length - 1) return [param];
    const tail = param.slice(at + 1);
    return tail.length >= 4 ? [param, tail] : [param];
}

export function isStudioSlug(id: string): boolean {
    return STUDIO_SLUG_RE.test(id);
}

/** A stable slug for an approved submission: "st-" + its first 8 hex digits. */
export function studioSlugFor(submissionId: string): string {
    return `st-${submissionId.replace(/-/g, '').slice(0, 8).toLowerCase()}`;
}

export type TrialAdvice = 'running' | 'shelf' | 'extend' | 'return' | 'no_data';

/**
 * End-of-trial advice (spec 04 §E2): Q ≥ 65 shelf, 50–64 try 30 more days,
 * below 50 return with a report. Admins decide; this is only the suggestion.
 */
export function trialAdvice(q: number | null | undefined, trialEndsAt: Date, now: Date = new Date()): TrialAdvice {
    if (now < trialEndsAt) return 'running';
    if (q == null) return 'no_data';
    if (q >= 65) return 'shelf';
    if (q >= 50) return 'extend';
    return 'return';
}

/** Median of the numbers present; null when none. */
export function median(values: (number | null | undefined)[]): number | null {
    const xs = values.filter((v): v is number => typeof v === 'number' && Number.isFinite(v)).sort((a, b) => a - b);
    if (!xs.length) return null;
    const mid = xs.length >> 1;
    return xs.length % 2 ? xs[mid] : (xs[mid - 1] + xs[mid]) / 2;
}
