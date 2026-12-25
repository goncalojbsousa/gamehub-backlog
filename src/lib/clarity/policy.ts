/**
 * Microsoft Clarity (doc 37): when may the usage recorder run?
 *
 * Pure rules, shared by the gate in the page and by tests. Clarity runs only
 * when ALL of these hold:
 *  - the owner set NEXT_PUBLIC_CLARITY_ID (no id: nothing of Clarity in the page);
 *  - the page is not excluded (parents, family, sign-in, admin, studio, games…);
 *  - the browser sends no Global Privacy Control / Do Not Track signal;
 *  - the player is signed in with a birth year that makes them an adult
 *    (unknown age counts as a child: no prompt, no Clarity);
 *  - the player pressed "Đồng ý" less than CONSENT_TTL_MS ago.
 */

export const CONSENT_KEY = 'g9k.clarity.consent';
/** Fired on window when the choice changes in this tab (prompt or privacy page). */
export const CONSENT_EVENT = 'g9k:clarity-consent';
/** A choice (yes or no) is kept this long; after that the player is asked once more. */
export const CONSENT_TTL_MS = 180 * 24 * 60 * 60_000;

export type ConsentChoice = 'yes' | 'no';
export interface StoredConsent {
    v: 1;
    choice: ConsentChoice;
    /** When the choice was made (ms since epoch). */
    at: number;
}

/** Read a stored choice; anything malformed, from the future or expired counts as no choice. */
export function parseConsent(raw: string | null | undefined, now: number = Date.now()): StoredConsent | null {
    if (!raw) return null;
    try {
        const value = JSON.parse(raw) as Partial<StoredConsent>;
        if (value?.v !== 1 || (value.choice !== 'yes' && value.choice !== 'no') || typeof value.at !== 'number') return null;
        if (value.at > now + 60_000 || now - value.at >= CONSENT_TTL_MS) return null;
        return { v: 1, choice: value.choice, at: value.at };
    } catch {
        return null;
    }
}

export function serializeConsent(choice: ConsentChoice, now: number = Date.now()): string {
    return JSON.stringify({ v: 1, choice, at: now } satisfies StoredConsent);
}

/**
 * Pages Clarity never runs on, and where it is never offered: parents and
 * family (children), sign-in, admin, studio and expert tools (studio data),
 * account settings, own games and the API.
 */
const EXCLUDED = ['/parents', '/family', '/auth', '/admin', '/studio', '/expert', '/user/settings', '/g', '/api', '/test-security'];

export function excludedPath(pathname: string | null | undefined): boolean {
    if (!pathname) return true;
    const path = pathname.toLowerCase();
    return EXCLUDED.some((p) => path === p || path.startsWith(`${p}/`));
}

/** Pages where the prompt waits (a game is playing: nothing pops up while playing, P2). Clarity may still run there. */
export function quietPath(pathname: string | null | undefined): boolean {
    if (!pathname) return true;
    return /^\/(play|game|random|privacy)(\/|$)/.test(pathname);
}

/** Global Privacy Control or Do Not Track: treated as "no", and the player is not asked. */
export function privacySignal(nav?: { globalPrivacyControl?: unknown; doNotTrack?: unknown; msDoNotTrack?: unknown } | null, win?: { doNotTrack?: unknown } | null): boolean {
    const yes = (v: unknown) => v === true || v === '1' || v === 'yes' || v === 1;
    return Boolean(nav && (yes(nav.globalPrivacyControl) || yes(nav.doNotTrack) || yes(nav.msDoNotTrack))) || Boolean(win && yes(win.doNotTrack));
}

/** What the gate needs to know about the player. */
export interface AgeView {
    signedIn: boolean;
    birthYear: number | null | undefined;
    minor: boolean | undefined;
    needsBirthYear: boolean | undefined;
}

/** Only a signed-in account whose birth year says adult. Everything else (guest, unknown, under 18) is no. */
export function adultForSure(age: AgeView | null | undefined): boolean {
    if (!age || !age.signedIn) return false;
    if (age.needsBirthYear !== false || age.minor !== false) return false;
    return typeof age.birthYear === 'number' && Number.isInteger(age.birthYear);
}

export type ClarityDecision = 'off' | 'ask' | 'wait' | 'run';

export interface DecisionInput {
    id: string | null | undefined;
    pathname: string | null | undefined;
    signal: boolean;
    age: AgeView | null | undefined;
    consent: StoredConsent | null;
}

/**
 * off: nothing (no id, excluded page, signal, not a sure adult, said no);
 * ask: show the prompt; wait: would ask, but not on this page; run: load Clarity.
 */
export function decide({ id, pathname, signal, age, consent }: DecisionInput): ClarityDecision {
    if (!validClarityId(id)) return 'off';
    if (excludedPath(pathname)) return 'off';
    if (signal) return 'off';
    if (!adultForSure(age)) return 'off';
    if (consent?.choice === 'yes') return 'run';
    if (consent?.choice === 'no') return 'off';
    return quietPath(pathname) ? 'wait' : 'ask';
}

/** Clarity project ids are short lowercase letters and digits; anything else is ignored (it lands in a script URL). */
export function validClarityId(id: string | null | undefined): id is string {
    return typeof id === 'string' && /^[a-z0-9]{6,16}$/.test(id);
}

/** Coarse page tag for grouping sessions: the first path segment, never ids or codes. */
export function pageTag(pathname: string | null | undefined): string {
    const first = (pathname ?? '/').split('/')[1] ?? '';
    return /^[a-z-]{1,20}$/.test(first) ? first : first ? 'other' : 'home';
}

export function deviceTag(width: number): 'phone' | 'tablet' | 'desktop' {
    return width < 640 ? 'phone' : width < 1024 ? 'tablet' : 'desktop';
}
