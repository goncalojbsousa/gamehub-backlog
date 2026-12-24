/** Browser side of passkeys (docs/nghiep-vu/116-dang-nhap-passkey.md). SimpleWebAuthn loads only when someone presses a passkey button. */
import { signIn } from 'next-auth/react';
import type { PasskeyItem } from '@/src/lib/passkey/rules';
import type { PasskeyCopy } from './copy';

/** What went wrong, as the key of the sentence to show. */
export type PasskeyProblem = keyof Pick<
    PasskeyCopy,
    'unsupported' | 'cancelled' | 'exists' | 'tooMany' | 'needsBirthYear' | 'recentText' | 'signInFailed' | 'failed'
>;

const BY_CODE: Record<string, PasskeyProblem> = {
    'passkey.exists': 'exists',
    'passkey.too_many': 'tooMany',
    'passkey.needs_birth_year': 'needsBirthYear',
    'passkey.recent_sign_in': 'recentText',
};

export function passkeysSupported(): boolean {
    return typeof window !== 'undefined' && typeof window.PublicKeyCredential === 'function' && Boolean(navigator.credentials?.create);
}

async function post(url: string, body?: unknown): Promise<{ ok: boolean; data: any }> {
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'same-origin',
        ...(body === undefined ? {} : { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
    });
    return { ok: res.ok, data: await res.json().catch(() => ({})) };
}

/** The device's own prompt failed. Browsers give one name, NotAllowedError, to "closed", "timed out" and "no passkey here". */
function promptProblem(error: unknown): PasskeyProblem {
    const name = error instanceof Error ? error.name : '';
    if (name === 'NotAllowedError' || name === 'AbortError') return 'cancelled';
    if (name === 'InvalidStateError') return 'exists';
    return 'failed';
}

export async function addPasskey(): Promise<{ passkey: PasskeyItem } | { problem: PasskeyProblem }> {
    if (!passkeysSupported()) return { problem: 'unsupported' };
    try {
        const [lib, options] = await Promise.all([import('@simplewebauthn/browser'), post('/api/passkeys/registration-options')]);
        if (!options.ok) return { problem: BY_CODE[options.data.code] ?? 'failed' };
        let response;
        try {
            response = await lib.startRegistration({ optionsJSON: options.data });
        } catch (error) {
            return { problem: promptProblem(error) };
        }
        const saved = await post('/api/passkeys', response);
        return saved.ok ? { passkey: saved.data.passkey } : { problem: BY_CODE[saved.data.code] ?? 'failed' };
    } catch {
        return { problem: 'failed' };
    }
}

/** Signs in; null when it worked. The caller then loads the page again, so everything reads the new session. */
export async function signInWithPasskey(): Promise<PasskeyProblem | null> {
    if (!passkeysSupported()) return 'unsupported';
    try {
        const [lib, options] = await Promise.all([import('@simplewebauthn/browser'), post('/api/passkeys/sign-in-options')]);
        if (!options.ok) return 'signInFailed';
        let response;
        try {
            response = await lib.startAuthentication({ optionsJSON: options.data });
        } catch (error) {
            return promptProblem(error);
        }
        const result = await signIn('passkey', { response: JSON.stringify(response), redirect: false });
        return result?.ok && !result.error ? null : 'signInFailed';
    } catch {
        return 'signInFailed';
    }
}
