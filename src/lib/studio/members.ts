/**
 * E1 · Studio members (spec 04 §0.1): the owner edits the studio and invites
 * members; anyone may leave; a studio always keeps an owner (the database
 * checks this too). Pure and client-safe; hashing lives in ./codes.
 */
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

/** The name other members see: never an email. */
export function memberName(user: { username: string | null; name: string | null }): string | null {
    const pick = user.username?.trim() || user.name?.trim() || '';
    return pick && !pick.includes('@') ? pick.slice(0, 40) : null;
}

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
