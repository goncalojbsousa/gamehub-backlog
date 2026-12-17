/**
 * "Mùa Yêu Thương" · a pretend clock for tests and screenshots only. `?at=<ISO time>` (and `?demo=<0..4>`
 * for sample progress) are read only when the server was started with G9K_TEST_CLOCK=1, which is
 * never set on Vercel: in production both parameters are ignored and the real clock is used.
 * With the pretend clock nothing is written (the database keeps its own clock anyway).
 */

export const testClockOn = (): boolean => process.env.G9K_TEST_CLOCK === '1';

export interface CampaignClock {
    now: Date;
    /** False when the clock is pretend: nothing may be written. */
    real: boolean;
    /** Sample progress for screenshots (chapters done), or null. */
    demo: number | null;
}

export function campaignClock(url: string | URL | null): CampaignClock {
    if (!testClockOn() || !url) return { now: new Date(), real: true, demo: null };
    const params = new URL(url, 'http://local').searchParams;
    const at = params.get('at');
    const t = at ? Date.parse(at) : NaN;
    const demoRaw = params.get('demo');
    const demo = demoRaw !== null && /^[0-4]$/.test(demoRaw) ? Number(demoRaw) : null;
    if (!Number.isFinite(t)) return { now: new Date(), real: demo === null, demo };
    return { now: new Date(t), real: false, demo };
}
