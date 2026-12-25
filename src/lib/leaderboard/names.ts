/**
 * Bảng xếp hạng · who is shown by name (server side; pure, testable).
 *
 * Safe by default (rules 02 · A7, 04): on the global board a player is shown
 * by their public nickname (User.username) only when every one of these holds:
 * signed in, 18 or older by the birth year they gave, a public profile,
 * "hiện tên tôi trên bảng" left on, and no family group. Everyone else is
 * "Phi hành gia #ab12" with no link. Never an email, a real name or a photo.
 * Group boards show the nickname each member chose in the group (members only).
 */

import { createHash } from 'node:crypto';
import { safeUsername } from '@/src/lib/auth/public-username';
import { isMinor } from '@/src/lib/player/age';
import type { NameStatus } from './rules';

export interface NameFacts {
    signedIn: boolean;
    username: string | null;
    birthYear: number | null;
    isProfilePublic: boolean;
    leaderboardName: boolean;
    inFamilyGroup: boolean;
}

/** Why a name is or is not shown on the global board, checked in order of safety. */
export function nameStatus(f: NameFacts, year?: number): NameStatus {
    if (!f.signedIn) return 'guest';
    if (f.inFamilyGroup) return 'family';
    if (f.birthYear == null) return 'noAge';
    if (isMinor(f.birthYear, year)) return 'minor';
    if (!f.isProfilePublic) return 'private';
    if (!safeUsername(f.username)) return 'noUsername';
    if (!f.leaderboardName) return 'off';
    return 'shown';
}

/**
 * Four hex characters that tell anonymous rows apart on one board. A hash of
 * the player id with a fixed label: the id itself never leaves the server.
 */
export function anonTag(playerId: string): string {
    return createHash('sha256').update(`g9k-board:${playerId}`).digest('hex').slice(0, 4);
}

/** The name and link a row shows on the global board. */
export function publicIdentity(playerId: string, f: NameFacts, year?: number): { name: string | null; tag: string | null; href: string | null } {
    if (nameStatus(f, year) === 'shown' && f.username) {
        return { name: f.username, tag: null, href: `/user/${encodeURIComponent(f.username)}` };
    }
    return { name: null, tag: anonTag(playerId), href: null };
}
