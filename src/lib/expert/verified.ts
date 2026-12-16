/**
 * S4 · Read-only contract for other streams (docs/nghiep-vu/17-tien-si-xac-nhan-game.md §3):
 *
 *   isExpertVerified(gameSlug)  → Promise<boolean>
 *   expertVerifiedSlugs()       → Promise<string[]>   newest verification first
 *   expertVerification(gameSlug) → Promise<ExpertVerifiedView | null>   details for the badge
 *
 * Cached 10 minutes under the "expert-verified" tag, refreshed at once when a
 * form is verified or superseded. A failed read answers "not verified": no
 * game is ever hidden because of this, it only goes without the badge.
 * Public data only: the signers' field labels, never a name or an email.
 */
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { expertLabel } from './rules';

export const EXPERT_VERIFIED_TAG = 'expert-verified';

export interface ExpertVerifiedView {
    gameSlug: string;
    buildVersion: string;
    /** ISO date of the verification (the last signature). */
    verifiedAt: string;
    /** "TS. Thiết kế game", one per signer. */
    signers: string[];
}

const readAll = cachedRead(
    'expert-verified',
    async (): Promise<ExpertVerifiedView[]> => {
        const rows = await prisma.expertVerification.findMany({
            where: { status: 'VERIFIED' },
            orderBy: { verifiedAt: 'desc' },
            select: { gameSlug: true, buildVersion: true, verifiedAt: true, signatures: { select: { expertId: true }, orderBy: { signedAt: 'asc' } } },
        });
        const ids = [...new Set(rows.flatMap((r) => r.signatures.map((s) => s.expertId)))];
        const fields = new Map(
            (ids.length ? await prisma.expert.findMany({ where: { userId: { in: ids } }, select: { userId: true, field: true } }) : []).map((e) => [e.userId, e.field]),
        );
        return rows.map((r) => ({
            gameSlug: r.gameSlug,
            buildVersion: r.buildVersion,
            verifiedAt: (r.verifiedAt ?? new Date(0)).toISOString(),
            signers: r.signatures.map((s) => expertLabel(fields.get(s.expertId) ?? 'chuyên môn')),
        }));
    },
    () => [],
    ['expert-verified-v1'],
    { revalidate: 600, tags: [EXPERT_VERIFIED_TAG], timeoutMs: 2500 },
);

export async function expertVerifiedSlugs(): Promise<string[]> {
    return (await readAll()).map((v) => v.gameSlug);
}

export async function isExpertVerified(gameSlug: string): Promise<boolean> {
    return (await readAll()).some((v) => v.gameSlug === gameSlug);
}

export async function expertVerification(gameSlug: string): Promise<ExpertVerifiedView | null> {
    return (await readAll()).find((v) => v.gameSlug === gameSlug) ?? null;
}
