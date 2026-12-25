/**
 * Doc 76 · "Đã kiểm chứng kiến thức": the pure rules, shared by the API, the
 * pages and the tests. Client-safe. The database checks the same rules again
 * (prisma/migrations/20270122110000_knowledge_fact_check).
 *
 * The verdicts are the jam's (src/lib/jams/rules.ts), one vocabulary for both.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { FACT_CHECKS, type FactCheck } from '@/src/lib/jams/rules';
import { SIGN_CODE_RE } from './rules';

export { FACT_CHECKS, type FactCheck };

/** Cache tag of the public label (src/lib/expert/knowledge-checked.ts). */
export const KNOWLEDGE_CHECKED_TAG = 'knowledge-checked';

/** Đúng / Nên rõ hơn / Sai / Chưa có nguồn, as in docs/nghiep-vu/74b-kiem-chung-giot-nuoc-ao.md. */
export const COUNTS = ['correctCount', 'clarifyCount', 'wrongCount', 'unsourcedCount'] as const;
export type CountKey = (typeof COUNTS)[number];
export type Counts = Record<CountKey, number>;
export const MAX_COUNT = 2000;
export const totalOf = (c: Counts) => COUNTS.reduce((sum, k) => sum + c[k], 0);

export const MAX_SOURCES = 60;
export const MIN_FAIL_NOTE = 10;
export interface Source {
    name: string;
    url: string;
}
// Same shape as app_private.knowledge_sources_ok: a public https address, never another scheme.
const SOURCE_URL_RE = /^https:\/\/[^\s/]+\.\S+$/;
export const sourceSchema = z.object({ name: z.string().trim().min(2).max(160), url: z.string().trim().max(500).regex(SOURCE_URL_RE) }).strict();

const count = z.number().int().min(0).max(MAX_COUNT);
export const knowledgeCreateSchema = z
    .object({
        gameSlug: z.string().trim().min(1).max(64).regex(/^[a-z0-9][a-z0-9-]*$/),
        // Only for a game hosted elsewhere: own and studio games name their running build themselves.
        buildVersion: z.string().trim().regex(/^[0-9A-Za-z][0-9A-Za-z._+-]{0,19}$/).optional(),
        buildHash: z.string().trim().toLowerCase().regex(/^[0-9a-f]{7,64}$/).optional(),
    })
    .strict();
export const knowledgeEditSchema = z
    .object({
        correctCount: count.optional(),
        clarifyCount: count.optional(),
        wrongCount: count.optional(),
        unsourcedCount: count.optional(),
        sources: z.array(sourceSchema).max(MAX_SOURCES).optional(),
        note: z.string().trim().max(1000).optional(),
        verdict: z.enum(FACT_CHECKS).optional(),
    })
    .strict();
export const knowledgeActionSchema = z.discriminatedUnion('action', [
    z.object({ action: z.literal('code') }).strict(),
    // `attest`: "I compared every sentence with its source myself". An AI review is preparation only.
    z.object({ action: z.literal('sign'), code: z.string().trim().regex(SIGN_CODE_RE), attest: z.literal(true) }).strict(),
    z.object({ action: z.literal('newBuild') }).strict(),
]);

/** Sources as stored, dropping anything that is not a name and an https link. */
export function parseSources(raw: unknown): Source[] {
    if (!Array.isArray(raw)) return [];
    return raw.flatMap((s) => {
        const r = sourceSchema.safeParse(s);
        return r.success ? [r.data] : [];
    });
}

/**
 * Sources typed or pasted one per line: `Tên | https://…`, `Tên https://…` or
 * the Markdown `[Tên](https://…)` a review document uses.
 */
export function readSourceLines(text: string): { sources: Source[]; badLines: number[] } {
    const sources: Source[] = [];
    const badLines: number[] = [];
    text.split('\n').forEach((raw, i) => {
        const line = raw.trim().replace(/^[-*]\s+/, '');
        if (!line) return;
        const m = /^\[(.+)\]\((\S+)\)$/.exec(line) ?? /^(.+?)[\s|]+(\S+)$/.exec(line);
        const r = m && sourceSchema.safeParse({ name: m[1], url: m[2] });
        if (r && r.success) sources.push(r.data);
        else badLines.push(i + 1);
    });
    return { sources, badLines };
}
export const sourceLines = (sources: readonly Source[]) => sources.map((s) => `${s.name} | ${s.url}`).join('\n');

export type KnowledgeProblem = 'verdict' | 'wrong' | 'empty' | 'sources' | 'note' | 'notNeeded';
export interface KnowledgeResult extends Counts {
    verdict: FactCheck;
    sources: readonly Source[];
    note: string;
}

/** What still stops the form from being signed; the same rule as "ExpertKnowledgeCheck_result_check". */
export function knowledgeProblems(f: KnowledgeResult): KnowledgeProblem[] {
    switch (f.verdict) {
        case 'PENDING':
            return ['verdict'];
        case 'PASS':
            return [...(f.wrongCount > 0 ? ['wrong' as const] : []), ...(totalOf(f) === 0 ? ['empty' as const] : []), ...(f.sources.length === 0 ? ['sources' as const] : [])];
        case 'FAIL':
            return f.note.trim().length < MIN_FAIL_NOTE ? ['note'] : [];
        case 'NOT_NEEDED':
            return totalOf(f) > 0 ? ['notNeeded'] : [];
    }
}

/**
 * The build players get now: `known` for own and studio games, `external` for a
 * publisher's game whose version Game9K cannot see (an admin reports a new one),
 * `missing` when it should be known but is not: then no label, never a guess.
 */
export type RunningBuild = { kind: 'known'; version: string; hash: string } | { kind: 'external' } | { kind: 'missing' };

export const sameBuild = (buildHash: string, running: RunningBuild): boolean => running.kind === 'external' || (running.kind === 'known' && running.hash === buildHash);

/**
 * The one rule of the public label: a check signed by an expert, PASS, not one
 * wrong sentence left, for the very build players get.
 */
export function showsLabel(f: { status: string; verdict: string; wrongCount: number; signedById: string | null; buildHash: string }, running: RunningBuild): boolean {
    return f.status === 'SIGNED' && Boolean(f.signedById) && f.verdict === 'PASS' && f.wrongCount === 0 && sameBuild(f.buildHash, running);
}
