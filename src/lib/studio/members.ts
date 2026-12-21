/**
 * E1 · Studio members (spec 04 §0.1): the owner edits the studio and invites
 * members; anyone may leave; a studio always keeps an owner (the database
 * checks this too). Pure and client-safe; hashing lives in ./codes.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { INVITE_CODE_RE, normaliseCode } from './rules';
import { text } from './fields';

/** People in one studio, owners included. */
export const MAX_MEMBERS = 10;
/** Codes the owner may have open at once. */
export const MAX_OPEN_MEMBER_INVITES = 5;
/** A member code lasts a week (the database allows up to 30 days). */
export const MEMBER_INVITE_TTL_MS = 7 * 24 * 60 * 60_000;

export type StudioRole = 'OWNER' | 'MEMBER';

export const studioEditSchema = z
    .object({
        name: text(2, 60),
        contactEmail: z.string().trim().toLowerCase().pipe(z.email().max(255)),
    })
    .strict();

export const memberJoinSchema = z
    .object({ code: z.string().transform(normaliseCode).pipe(z.string().regex(INVITE_CODE_RE)) })
    .strict();

export const memberRoleSchema = z.object({ role: z.enum(['OWNER', 'MEMBER']) }).strict();

export type MemberChange = { ok: true } | { ok: false; error: 'owner' | 'owner_last' };

/**
 * May `actor` take `target` out of the studio (or step out, when they are the same person)?
 * Members may only leave; owners may remove anyone; never the last owner.
 */
export function canRemoveMember(actor: { id: string; role: StudioRole }, target: { id: string; role: StudioRole }, owners: number): MemberChange {
    if (actor.id !== target.id && actor.role !== 'OWNER') return { ok: false, error: 'owner' };
    if (target.role === 'OWNER' && owners <= 1) return { ok: false, error: 'owner_last' };
    return { ok: true };
}

/** Owners set roles; demoting the last owner is refused. */
export function canChangeRole(actor: { role: StudioRole }, target: { role: StudioRole }, to: StudioRole, owners: number): MemberChange {
    if (actor.role !== 'OWNER') return { ok: false, error: 'owner' };
    if (target.role === 'OWNER' && to === 'MEMBER' && owners <= 1) return { ok: false, error: 'owner_last' };
    return { ok: true };
}

/**
 * The name shown in the member list: never an email. `name` is often a real name from the
 * sign-in provider, so only an owner (and the person themselves) sees it; other members get
 * the username alone.
 */
export function memberName(user: { username: string | null; name: string | null }, withRealName = true): string | null {
    const pick = user.username?.trim() || (withRealName ? user.name?.trim() : '') || '';
    return pick && !pick.includes('@') ? pick.slice(0, 40) : null;
}

/**
 * Who in a studio sees personal details (real names, the rights declaration with its legal name
 * and country): the owners, and admins on their own pages. Members see their own only.
 */
export const seesPrivate = (role: StudioRole | null): boolean => role === 'OWNER';

export interface StudioMemberView {
    userId: string;
    name: string | null;
    role: StudioRole;
    joinedAt: string;
    isYou: boolean;
}

export interface StudioInviteView {
    id: string;
    expiresAt: string;
    createdAt: string;
}

export const joinLink = (origin: string, code: string) => `${origin}/studio?join=${encodeURIComponent(code)}`;

/** G6 · Why a studio is suspended: no owner left (set by the database) or the Game9K team. */
export type SuspendReason = 'NO_OWNER' | 'ADMIN';

export interface SuspendedStudioView {
    id: string;
    name: string;
    reason: SuspendReason;
    suspendedAt: string;
    owners: number;
    members: number;
    games: number;
}

/** The person an admin names to run a restored studio, as the server found them. */
export interface Heir {
    adult: boolean;
    banned: boolean;
    /** Studios they belong to, not counting this one. */
    otherStudios: number;
}

export type RestoreCheck = { ok: true; addOwner: boolean } | { ok: false; error: 'bad_state' | 'owner_needed' | 'owner_unknown' | 'owner_age' | 'owner_full' };

/**
 * G6 · May an admin bring a suspended studio back? A studio always has an owner when ACTIVE:
 * one already there, or the adult the admin names (`heir`, null when none was named or found).
 */
export function restoreCheck(studio: { status: string; owners: number }, named: boolean, heir: Heir | null, maxStudios: number): RestoreCheck {
    if (studio.status !== 'SUSPENDED') return { ok: false, error: 'bad_state' };
    if (!named) return studio.owners > 0 ? { ok: true, addOwner: false } : { ok: false, error: 'owner_needed' };
    if (!heir) return { ok: false, error: 'owner_unknown' };
    if (!heir.adult || heir.banned) return { ok: false, error: 'owner_age' };
    if (heir.otherStudios >= maxStudios) return { ok: false, error: 'owner_full' };
    return { ok: true, addOwner: true };
}

export const studioRestoreSchema = z.object({ owner: z.string().trim().max(40).default('') }).strict();
