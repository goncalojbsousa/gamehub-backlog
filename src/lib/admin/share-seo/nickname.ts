/** Whose nickname an admin may see behind "Người chơi #…" (docs/nghiep-vu/96-chia-se-va-seo.md §2). Server only. */
import slugify from 'slugify';
import { isMinor, vnYear } from '@/src/lib/player/age';

/** Words of a name, an email's first part or a username, without accents: "Trần Khôi" → ["tran", "khoi"]. */
const wordsOf = (text: string) =>
    text.toLowerCase().replace(/đ/g, 'd').normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter((w) => w.length > 1);

/**
 * True when a username gives away the real name or the email. A new account's username is made from them
 * (generateUniqueUsername in authConfig.ts), so it only counts as a nickname once the player chose another.
 * On the safe side: one shared word is enough.
 */
export function tellsWho(username: string, name: string | null, email: string | null): boolean {
    const flat = wordsOf(username).join('');
    // slugify also spells other alphabets in Latin letters, as it did when the username was made.
    const known = [...wordsOf(name ?? ''), ...wordsOf(slugify(name ?? '')), ...wordsOf((email ?? '').split('@')[0])];
    return known.some((w) => (w.length > 2 ? flat.includes(w) : wordsOf(username).includes(w)));
}

export interface SharerUser {
    username: string | null;
    birthYear: number | null;
    /** Read only to keep them hidden: compared with the username, never sent. */
    name: string | null;
    email: string | null;
}

/**
 * The nickname an admin may open, or null. Only a sure adult's own username: a child, an account without
 * a birth year, a guest and an account that never chose a username all answer the same null, so the answer
 * itself never points at a child.
 */
export function openNickname(user: SharerUser | null | undefined, year: number = vnYear()): string | null {
    if (!user || user.birthYear === null || isMinor(user.birthYear, year)) return null;
    if (!user.username || user.username.includes('@') || tellsWho(user.username, user.name, user.email)) return null;
    return user.username;
}
