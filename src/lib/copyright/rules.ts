/**
 * Copyright claims, following Decree 17/2023/ND-CP Art. 113 and 114:
 *  - a rights holder's complete claim: hide the game within 72 hours and tell both sides;
 *  - no objection within 10 working days: take it down for good;
 *  - an objection with documents: put the game back within 72 hours and pass it on;
 *  - a written request from an enforcement agency or court: take down within 24 hours.
 * Client-safe.
 */
import { idFromSlug } from '@/src/data/own-game-paths';
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { optionalUrl, paragraph, text } from '@/src/lib/studio/fields';
import { SIGNER_KINDS } from '@/src/lib/studio/declaration';
import { workingDaysBetween } from '@/src/lib/studio/rules';

export const CLAIM_STATUSES = ['RECEIVED', 'HIDDEN', 'RESTORED', 'REMOVED', 'REJECTED'] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export const ACT_WITHIN_MS = 72 * 3_600_000;
export const OBJECTION_WORKING_DAYS = 10;
/** Claims one address may send per day. */
export const MAX_CLAIMS_PER_DAY = 5;

export const claimSchema = z
    .object({
        /** `/play/<slug>` address or the slug itself. */
        game: z.string().trim().min(1).max(300),
        claimantKind: z.enum(SIGNER_KINDS),
        claimantName: text(2, 120),
        claimantId: text(0, 40).default(''),
        address: text(5, 200),
        email: z.string().trim().toLowerCase().pipe(z.email().max(255)),
        phone: z.string().trim().regex(/^\+?[\d\s().-]{8,30}$/),
        work: paragraph(2, 500),
        ownership: paragraph(10, 1000),
        infringement: paragraph(10, 2000),
        evidenceUrl: optionalUrl,
        signerName: text(2, 120),
        truthful: z.literal(true),
        /** Left empty by people. */
        website: z.string().max(200).default(''),
    })
    .strict();
export type ClaimInput = z.infer<typeof claimSchema>;

/** The game's slug in whatever the person pasted, or null. */
export function slugFromInput(input: string): string | null {
    const path = input.match(/\/play\/([a-z0-9-]{1,64})(?:[/?#]|$)/i)?.[1];
    const slug = path ?? (/^[a-z0-9-]{1,64}$/i.test(input) ? input : null);
    return slug ? idFromSlug(slug.toLowerCase()) : null;
}

export const counterSchema = z
    .object({ text: paragraph(20, 2000), evidenceUrl: optionalUrl, signerName: text(2, 120), truthful: z.literal(true) })
    .strict();

export const CLAIM_ACTIONS = ['hide', 'reject', 'restore', 'remove', 'order'] as const;
export type ClaimAction = (typeof CLAIM_ACTIONS)[number];
export const claimReviewSchema = z.object({ action: z.enum(CLAIM_ACTIONS), note: z.string().trim().max(1000).optional() }).strict();

export interface ClaimClock {
    status: ClaimStatus;
    receivedAt: Date;
    hiddenAt: Date | null;
    counterAt: Date | null;
}

export type ClaimResult = { ok: true; to: ClaimStatus } | { ok: false; error: 'bad_state' | 'note_required' | 'too_early' | 'has_objection' };

/** Whether an admin may take this step now. `order` is a request from an agency or court: it wins at any stage. */
export function claimTransition(c: ClaimClock, action: ClaimAction, note?: string | null, now: Date = new Date()): ClaimResult {
    const noted = !!note?.trim();
    switch (action) {
        case 'hide':
            return c.status === 'RECEIVED' ? { ok: true, to: 'HIDDEN' } : { ok: false, error: 'bad_state' };
        case 'reject':
            if (c.status !== 'RECEIVED') return { ok: false, error: 'bad_state' };
            return noted ? { ok: true, to: 'REJECTED' } : { ok: false, error: 'note_required' };
        case 'restore':
            if (c.status !== 'HIDDEN') return { ok: false, error: 'bad_state' };
            return noted ? { ok: true, to: 'RESTORED' } : { ok: false, error: 'note_required' };
        case 'remove':
            if (c.status !== 'HIDDEN' || !c.hiddenAt) return { ok: false, error: 'bad_state' };
            if (c.counterAt) return { ok: false, error: 'has_objection' };
            if (workingDaysBetween(c.hiddenAt, now) < OBJECTION_WORKING_DAYS) return { ok: false, error: 'too_early' };
            return noted ? { ok: true, to: 'REMOVED' } : { ok: false, error: 'note_required' };
        case 'order':
            if (c.status === 'REMOVED') return { ok: false, error: 'bad_state' };
            return noted ? { ok: true, to: 'REMOVED' } : { ok: false, error: 'note_required' };
    }
}

/** Objections are taken while the game is hidden, once. */
export function canObject(c: ClaimClock): boolean {
    return c.status === 'HIDDEN' && !c.counterAt;
}

/** When the team must act next, or null while waiting for the other side or when closed. */
export function actBy(c: ClaimClock): Date | null {
    if (c.status === 'RECEIVED') return new Date(c.receivedAt.getTime() + ACT_WITHIN_MS);
    if (c.status === 'HIDDEN' && c.counterAt) return new Date(c.counterAt.getTime() + ACT_WITHIN_MS);
    return null;
}

/** Working days the studio still has to object. */
export function objectionDaysLeft(c: ClaimClock, now: Date = new Date()): number {
    return c.status === 'HIDDEN' && c.hiddenAt ? Math.max(0, OBJECTION_WORKING_DAYS - workingDaysBetween(c.hiddenAt, now)) : 0;
}
