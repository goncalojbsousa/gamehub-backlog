/** The player's Clarity choice on this device (localStorage), and what the gate needs to read it. */
import { CONSENT_EVENT, CONSENT_KEY, parseConsent, privacySignal, serializeConsent, type AgeView, type ConsentChoice, type StoredConsent } from '@/src/lib/clarity/policy';
import type { PlayerApi } from '@/src/context/playerContext';

export function readConsent(): StoredConsent | null {
    try {
        return parseConsent(localStorage.getItem(CONSENT_KEY));
    } catch {
        return null;
    }
}

export function saveConsent(choice: ConsentChoice) {
    try {
        localStorage.setItem(CONSENT_KEY, serializeConsent(choice));
    } catch {}
    window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function browserSignal(): boolean {
    if (typeof navigator === 'undefined') return true;
    return privacySignal(navigator as unknown as Record<string, unknown>, window as unknown as Record<string, unknown>);
}

export function ageView(player: PlayerApi | null): AgeView | null {
    if (!player?.identity || !player.progress) return null;
    const age = player.progress.age;
    return {
        signedIn: player.identity.kind === 'account',
        birthYear: age?.birthYear,
        minor: age?.minor,
        needsBirthYear: age?.needsBirthYear,
    };
}
