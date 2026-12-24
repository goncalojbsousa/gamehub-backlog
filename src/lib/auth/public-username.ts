/**
 * The name strangers may see for an account: share links, challenges, recaps, boards, jam teams.
 *
 * Rule A7 and spec 02 C2: a nickname the person chose, never an email and never the real name by
 * default. Accounts made before 23/12/2026 got their username from the name or, for an email
 * sign-in, from the whole email address: those are told apart here and not shown.
 */
import slugify from 'slugify';
import { isMinor } from '@/src/lib/player/age';

/** What the settings form accepts; anything else was made by the old sign-up (an email keeps its "@" and dots). */
const USERNAME_RE = /^[A-Za-z0-9_-]+$/;
/** Given at sign-up; says nothing about the person. */
const NEUTRAL_RE = /^player-[a-z0-9]{8}$/;
const LETTERS = 'abcdefghjkmnpqrstuvwxyz23456789';

/** A neutral first username, e.g. `player-7km2q9xd`; the person may choose another in the settings. */
export function neutralUsername(bytes: Uint8Array = crypto.getRandomValues(new Uint8Array(8))): string {
    return `player-${Array.from(bytes.slice(0, 8), (b) => LETTERS[b % LETTERS.length]).join('')}`;
}

/** The username when it can be shown at all: never an email address. */
export function safeUsername(username: string | null | undefined): string | null {
    return username && USERNAME_RE.test(username) ? username : null;
}

/**
 * The name on a share link, a challenge or a recap (owner 23/12/2026, V-21): the chosen username of a
 * known adult, as on the global board. Under 18, or no birth year yet: null, "Bạn của bạn".
 */
export function shareNickname(user: { username: string | null; name: string | null; birthYear: number | null } | null | undefined, year?: number): string | null {
    return user?.birthYear == null || isMinor(user.birthYear, year) ? null : chosenUsername(user);
}

/** The username only when the person chose it: not the neutral one, not one made from their real name. */
export function chosenUsername(user: { username: string | null; name: string | null } | null | undefined): string | null {
    const username = safeUsername(user?.username);
    if (!username || NEUTRAL_RE.test(username)) return null;
    const fromName = user?.name ? slugify(user.name, { lower: true }) : '';
    if (fromName && username.startsWith(fromName) && /^\d*$/.test(username.slice(fromName.length))) return null;
    return username;
}
