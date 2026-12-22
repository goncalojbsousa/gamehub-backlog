/**
 * Doc 76 · Read-only contract of the "Đã kiểm chứng kiến thức" label:
 *
 *   knowledgeCheckedSlugs()     → Promise<string[]>   newest check first
 *   knowledgeChecked(gameSlug)  → Promise<KnowledgeCheckedView | null>
 *
 * Cached 10 minutes like ./verified.ts, refreshed at once when a check is
 * signed or a studio build goes live. A failed read answers "no label".
 * Public data only: the signer's field, never a name, an email or the note.
 */
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { KNOWLEDGE_CHECKED_TAG, parseSources, showsLabel, totalOf, type Source } from './knowledge-rules';
import { expertLabel } from './rules';
import { ownBuild, studioBuilds } from './running-build';

export interface KnowledgeCheckedView {
    gameSlug: string;
    buildVersion: string;
    /** "TS. Sinh học". */
    signer: string;
    /** ISO date of the signature. */
    signedAt: string;
    total: number;
    correct: number;
    clarify: number;
    unsourced: number;
    sources: Source[];
}

const readAll = cachedRead(
    'knowledge-checked',
    async () => {
        const rows = await prisma.expertKnowledgeCheck.findMany({ where: { status: 'SIGNED', verdict: 'PASS', wrongCount: 0 }, orderBy: { signedAt: 'desc' } });
        const [experts, builds] = await Promise.all([
            prisma.expert.findMany({ where: { userId: { in: rows.flatMap((r) => r.signedById ?? []) } }, select: { userId: true, field: true } }),
            studioBuilds(rows.map((r) => r.gameSlug)),
        ]);
        const fields = new Map(experts.map((e) => [e.userId, e.field]));
        return rows
            .filter((r) => showsLabel(r, builds.get(r.gameSlug) ?? { kind: 'external' }))
            .map((r) => ({
                buildHash: r.buildHash,
                view: {
                    gameSlug: r.gameSlug,
                    buildVersion: r.buildVersion,
                    signer: expertLabel(fields.get(r.signedById!) ?? 'chuyên môn'),
                    signedAt: r.signedAt!.toISOString(),
                    total: totalOf(r),
                    correct: r.correctCount,
                    clarify: r.clarifyCount,
                    unsourced: r.unsourcedCount,
                    sources: parseSources(r.sources),
                } satisfies KnowledgeCheckedView,
            }));
    },
    () => [],
    ['knowledge-checked-v1'],
    { revalidate: 600, tags: [KNOWLEDGE_CHECKED_TAG], timeoutMs: 2500 },
);

/** Own games are compared outside the cache: it outlives a deployment, their files do not. */
async function live(): Promise<KnowledgeCheckedView[]> {
    return (await readAll())
        .filter(({ buildHash, view }) => {
            const own = ownBuild(view.gameSlug);
            return !own || (own.kind === 'known' && own.hash === buildHash);
        })
        .map((r) => r.view);
}

export async function knowledgeCheckedSlugs(): Promise<string[]> {
    return (await live()).map((v) => v.gameSlug);
}

export async function knowledgeChecked(gameSlug: string): Promise<KnowledgeCheckedView | null> {
    return (await live()).find((v) => v.gameSlug === gameSlug) ?? null;
}
