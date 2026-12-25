/**
 * C3 · Friend groups: pure rules shared by the server and the page.
 */
import { createHash, createHmac, randomInt } from 'node:crypto';

export const GROUP_KINDS = ['FRIENDS', 'FAMILY'] as const;
export type GroupKind = (typeof GROUP_KINDS)[number];

/** Ready-made lines that go with a game sent inside the family; there is no free text. */
export const GIFT_NOTES = ['TRY', 'TOGETHER', 'BEAT', 'RELAX'] as const;
export type GiftNote = (typeof GIFT_NOTES)[number];
/** Day limits a parent can choose (180 is the legal maximum for under-18s). */
export const DAILY_MINUTES = [30, 60, 90, 120, 180] as const;
/** Games one person can send per group in 24 hours. */
export const GIFTS_PER_DAY = 20;

export const MAX_GROUPS_PER_PLAYER = 5;
export const MAX_MEMBERS = 50;
export const INVITE_TTL_MS = 24 * 60 * 60_000;
export const INVITE_MAX_USES = 49;
export const NAME_MAX = 40;
export const NICKNAME_MAX = 24;

/** No 0/O/1/I/L: the code is read aloud and typed from a QR caption. */
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const INVITE_CODE_RE = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;

export function newInviteCode(): string {
    let out = '';
    for (let i = 0; i < 8; i++) out += ALPHABET[randomInt(ALPHABET.length)];
    return out;
}

/**
 * The code of one invite, worked out again from its id and a server secret, so
 * every member can see the group's one live code without the code being
 * stored: the table still holds only its hash.
 */
export function deriveInviteCode(inviteId: string, secret: string): string {
    const bytes = createHmac('sha256', secret).update(`g9k-friend-code:${inviteId}`).digest();
    let out = '';
    for (let i = 0; i < 8; i++) out += ALPHABET[bytes.readUInt32BE(i * 4) % ALPHABET.length];
    return out;
}

/** Typed codes: upper-case, drop spaces and dashes. */
export function normaliseCode(input: string): string {
    return input.toUpperCase().replace(/[\s-]/g, '');
}

export function hashInviteCode(code: string): string {
    return createHash('sha256').update(`g9k-friend:${normaliseCode(code)}`).digest('hex');
}

/** Monday 00:00 Vietnam time of the week containing `now`, as a UTC instant. */
export function vnWeekStart(now: Date = new Date()): Date {
    const shifted = new Date(now.getTime() + 7 * 3_600_000);
    const dow = (shifted.getUTCDay() + 6) % 7; // Monday = 0
    const monday = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate() - dow);
    return new Date(monday - 7 * 3_600_000);
}

export function cleanText(value: string, max: number): string {
    return value.replace(/\s+/g, ' ').trim().slice(0, max);
}
