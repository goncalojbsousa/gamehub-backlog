/**
 * What a studio declares about its rights each time it sends a game, modelled
 * on what Poki, CrazyGames and itch.io ask of developers and on how F-Droid
 * and Flathub check open-source licences. Client-safe.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { optionalUrl, paragraph, text } from './fields';

/** Date of the studio terms in force. Change it together with the text in components/legal/studio-terms. */
export const STUDIO_TERMS_VERSION = '2026-12-16';

export const SIGNER_KINDS = ['INDIVIDUAL', 'COMPANY'] as const;
/** OWN: made by the studio · LICENSED: written permission from the owner · OPEN_SOURCE: under an open licence. */
export const RIGHTS_BASES = ['OWN', 'LICENSED', 'OPEN_SOURCE'] as const;
export const AI_USES = ['NONE', 'ASSISTED', 'MOSTLY'] as const;

/** Non-commercial and no-derivatives licences do not let a portal host the game. */
export function isRestrictiveLicence(licence: string): boolean {
    return /\bN[CD]\b|non[\s-]?commercial|no[\s-]?deriv|all rights reserved/i.test(licence);
}

const fields = {
    signerKind: z.enum(SIGNER_KINDS),
    /** The person or company that owns or licenses the game and is bound by the terms. */
    legalName: text(2, 120),
    country: text(2, 60),
    /** The person ticking the box. */
    signerName: text(2, 120),
    basis: z.enum(RIGHTS_BASES),
    licence: text(0, 40).default(''),
    /** Permission letter or contract (LICENSED), public source code (OPEN_SOURCE). */
    proofUrl: optionalUrl,
    thirdParty: paragraph(2, 1000),
    ai: z.enum(AI_USES),
    aiNote: paragraph(0, 500).default(''),
    collectsData: z.boolean(),
    privacyUrl: optionalUrl,
    /** Not signed up to exclusive terms elsewhere that forbid this. */
    noConflict: z.literal(true),
    acceptTerms: z.literal(true),
    termsVersion: z.literal(STUDIO_TERMS_VERSION),
};

export const declarationSchema = z
    .object(fields)
    .strict()
    .superRefine((d, ctx) => {
        const need = (ok: boolean, path: string, message: string) => {
            if (!ok) ctx.addIssue({ code: 'custom', path: [path], message });
        };
        need(d.basis === 'OWN' || d.proofUrl !== '', 'proofUrl', 'proof_required');
        need(d.basis !== 'OPEN_SOURCE' || d.licence !== '', 'licence', 'licence_required');
        need(d.basis !== 'OPEN_SOURCE' || !isRestrictiveLicence(d.licence), 'licence', 'licence_restrictive');
        need(d.ai === 'NONE' || d.aiNote.length >= 2, 'aiNote', 'ai_note_required');
        need(!d.collectsData || d.privacyUrl !== '', 'privacyUrl', 'privacy_required');
    });

export type Declaration = z.infer<typeof declarationSchema>;

/** A stored declaration, read leniently: older versions may miss newer fields. */
export function readDeclaration(value: unknown): Partial<Declaration> {
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Partial<Declaration>) : {};
}

/** Credit an open-source game must carry where it is played. */
export function openSourceCredit(d: Partial<Declaration>): { licence: string | null; sourceUrl: string | null } {
    return d.basis === 'OPEN_SOURCE' && d.licence && d.proofUrl ? { licence: d.licence, sourceUrl: d.proofUrl } : { licence: null, sourceUrl: null };
}
