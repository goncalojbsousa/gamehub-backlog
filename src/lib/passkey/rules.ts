/** Passkey rules shared by the server and the settings page (docs/nghiep-vu/115-dang-nhap-passkey.md). No secrets, no database. */
import { isMinor } from '@/src/lib/player/age';

export const MAX_PASSKEYS = 10;
/** Adding a passkey needs a sign-in this fresh, so a child holding a parent's open phone cannot add their own. */
export const RECENT_SIGN_IN_MS = 10 * 60_000;

export const PASSKEY_DEVICES = ['iphone', 'ipad', 'android', 'mac', 'windows', 'other'] as const;
export type PasskeyDevice = (typeof PASSKEY_DEVICES)[number];

export type AddRefusal = 'passkey.needs_birth_year' | 'passkey.minor' | 'passkey.too_many' | 'passkey.recent_sign_in';

/** One passkey as the settings page shows it. */
export interface PasskeyItem {
    id: string;
    device: PasskeyDevice;
    synced: boolean;
    createdAt: string;
    lastUsedAt: string | null;
}

/** GET /api/passkeys */
export interface PasskeyList {
    /** False while the table does not exist yet: the whole feature stays hidden. */
    available: boolean;
    /** Why one cannot be added now, or null when it can. */
    refusal: AddRefusal | null;
    items: PasskeyItem[];
}

export function signedInRecently(authAt: unknown, now: number = Date.now()): boolean {
    return typeof authAt === 'number' && authAt <= now && now - authAt <= RECENT_SIGN_IN_MS;
}

/** Why this account may not add a passkey now; null when it may. The sign-in age comes last: the others cannot be fixed by signing in again. */
export function addRefusal(
    who: { birthYear: number | null; count: number; authAt: unknown },
    now: number = Date.now(),
): AddRefusal | null {
    if (who.birthYear == null) return 'passkey.needs_birth_year';
    if (isMinor(who.birthYear)) return 'passkey.minor';
    if (who.count >= MAX_PASSKEYS) return 'passkey.too_many';
    if (!signedInRecently(who.authAt, now)) return 'passkey.recent_sign_in';
    return null;
}

/** The kind of device only, never its model. An iPad in desktop mode says "Macintosh" and reads as a Mac. */
export function deviceFrom(userAgent: string | null | undefined): PasskeyDevice {
    const ua = userAgent ?? '';
    if (/iPhone|iPod/.test(ua)) return 'iphone';
    if (/iPad/.test(ua)) return 'ipad';
    if (/Android/.test(ua)) return 'android';
    if (/Macintosh/.test(ua)) return 'mac';
    if (/Windows/.test(ua)) return 'windows';
    return 'other';
}
