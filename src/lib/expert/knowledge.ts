/**
 * Doc 76 · The knowledge check on the server: an expert opens a form for the
 * running build, counts the sentences, lists the sources and signs with a code
 * sent to their own email. signKnowledgeCheck is the only place that signs, and
 * the database refuses anyone who is not an active expert. No script, admin or
 * AI review has a way to give a game the label.
 */
import { Prisma, type ExpertKnowledgeCheck } from '@prisma/client';
import { revalidateTag } from 'next/cache';
import type { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { RETIRED_OWN_GAMES, ownGames } from '@/src/data/own-games';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { hasConflict, type Viewer } from './auth';
import {
    KNOWLEDGE_CHECKED_TAG, knowledgeProblems, parseSources, sameBuild, totalOf,
    type FactCheck, type KnowledgeProblem, type Source, type knowledgeCreateSchema, type knowledgeEditSchema,
} from './knowledge-rules';
import { fail, guarded, ok, type Result } from './result';
import { SIGN_CODE_TRIES, expertLabel } from './rules';
import { runningBuild } from './running-build';
import { issueSignCode, matchSignCode } from './signing';

export interface KnowledgeView {
    id: string;
    gameSlug: string;
    gameTitle: string;
    gameUrl: string | null;
    buildVersion: string;
    correctCount: number;
    clarifyCount: number;
    wrongCount: number;
    unsourcedCount: number;
    total: number;
    sources: Source[];
    note: string;
    verdict: FactCheck;
    status: 'DRAFT' | 'SIGNED' | 'SUPERSEDED';
    /** Players now get another build: a signed check waits for a new one. */
    stale: boolean;
    problems: KnowledgeProblem[];
    signer: string | null;
    signedAt: string | null;
    createdAt: string;
    /** A code is out and still usable for this person. */
    codePending: boolean;
}

export interface KnowledgeList {
    checks: KnowledgeView[];
    /** Own games to suggest: they are the ones that carry written knowledge. */
    games: { slug: string; title: string }[];
}

type Row = ExpertKnowledgeCheck & { codes: { expiresAt: Date; attempts: number }[] };
const withMyCode = (v: Viewer) => ({ codes: { where: { userId: v.id, usedAt: null }, orderBy: { createdAt: 'desc' as const }, take: 1, select: { expiresAt: true, attempts: true } } });

async function view(r: Row): Promise<KnowledgeView> {
    const [game, running, signer] = await Promise.all([
        findAnyGame(r.gameSlug),
        r.status === 'SUPERSEDED' ? null : runningBuild(r.gameSlug),
        r.signedById ? prisma.expert.findUnique({ where: { userId: r.signedById }, select: { field: true } }) : null,
    ]);
    const sources = parseSources(r.sources);
    const verdict = r.verdict as FactCheck;
    const code = r.codes[0];
    return {
        id: r.id,
        gameSlug: r.gameSlug,
        gameTitle: game?.title ?? r.gameSlug,
        gameUrl: game?.url ?? null,
        buildVersion: r.buildVersion,
        correctCount: r.correctCount,
        clarifyCount: r.clarifyCount,
        wrongCount: r.wrongCount,
        unsourcedCount: r.unsourcedCount,
        total: totalOf(r),
        sources,
        note: r.note,
        verdict,
        status: r.status as KnowledgeView['status'],
        stale: running !== null && !sameBuild(r.buildHash, running),
        problems: knowledgeProblems({ ...r, verdict, sources }),
        signer: r.signedById ? expertLabel(signer?.field ?? 'chuyên môn') : null,
        signedAt: r.signedAt?.toISOString() ?? null,
        createdAt: r.createdAt.toISOString(),
        codePending: Boolean(code && code.expiresAt > new Date() && code.attempts < SIGN_CODE_TRIES),
    };
}

export async function listKnowledgeChecks(v: Viewer): Promise<Result<KnowledgeList>> {
    const rows = await prisma.expertKnowledgeCheck.findMany({ orderBy: { createdAt: 'desc' }, take: 60, include: withMyCode(v) });
    return ok({
        checks: await Promise.all(rows.map(view)),
        games: ownGames.filter((g) => !RETIRED_OWN_GAMES.has(g.id)).map((g) => ({ slug: g.id, title: g.title })),
    });
}

async function read(v: Viewer, id: string): Promise<Result<KnowledgeView>> {
    const r = await prisma.expertKnowledgeCheck.findUnique({ where: { id }, include: withMyCode(v) });
    return r ? ok(await view(r)) : fail('not_found', 404);
}

export async function createKnowledgeCheck(v: Viewer, input: z.infer<typeof knowledgeCreateSchema>): Promise<Result<KnowledgeView>> {
    if (!v.expert) return fail('forbidden', 403);
    if (!(await findAnyGame(input.gameSlug))) return fail('not_found', 404);
    if (await hasConflict(v.id, input.gameSlug)) return fail('conflict', 403);
    const running = await runningBuild(input.gameSlug);
    const buildVersion = running.kind === 'known' ? running.version : input.buildVersion;
    const buildHash = running.kind === 'known' ? running.hash : input.buildHash;
    if (running.kind === 'missing' || !buildVersion || !buildHash) return fail('build_needed');
    return guarded(async () => {
        const r = await prisma.expertKnowledgeCheck.create({ data: { gameSlug: input.gameSlug, buildVersion, buildHash, createdById: v.id }, select: { id: true } });
        return read(v, r.id);
    });
}

/** The draft an active expert without a tie to the game may work on, or why not. */
async function draft(v: Viewer, id: string): Promise<Result<ExpertKnowledgeCheck>> {
    if (!v.expert) return fail('forbidden', 403);
    const f = await prisma.expertKnowledgeCheck.findUnique({ where: { id } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'DRAFT') return fail('signed');
    if (await hasConflict(v.id, f.gameSlug)) return fail('conflict', 403);
    return ok(f);
}

export async function editKnowledgeCheck(v: Viewer, id: string, e: z.infer<typeof knowledgeEditSchema>): Promise<Result<KnowledgeView>> {
    const f = await draft(v, id);
    if (!f.ok) return f;
    return guarded(async () => {
        const { sources, ...rest } = e;
        await prisma.expertKnowledgeCheck.update({ where: { id }, data: { ...rest, ...(sources ? { sources: sources as unknown as Prisma.InputJsonValue } : {}), updatedAt: new Date() } });
        return read(v, id);
    });
}

/** A draft that can be signed now: complete, and still about the build players get. */
async function signable(v: Viewer, id: string): Promise<Result<ExpertKnowledgeCheck>> {
    const f = await draft(v, id);
    if (!f.ok) return f;
    if (knowledgeProblems({ ...f.data, verdict: f.data.verdict as FactCheck, sources: parseSources(f.data.sources) }).length) return fail('not_ready');
    if (!sameBuild(f.data.buildHash, await runningBuild(f.data.gameSlug))) return fail('build_changed');
    return f;
}

export async function sendKnowledgeCode(v: Viewer, id: string): Promise<Result<{ minutes: number }>> {
    const f = await signable(v, id);
    if (!f.ok) return f;
    const gameTitle = (await findAnyGame(f.data.gameSlug))?.title ?? f.data.gameSlug;
    return issueSignCode(v, { knowledgeCheckId: id }, { gameTitle, buildVersion: f.data.buildVersion });
}

export async function signKnowledgeCheck(v: Viewer, id: string, code: string): Promise<Result<KnowledgeView>> {
    const f = await signable(v, id);
    if (!f.ok) return f;
    const now = new Date();
    const codeId = await matchSignCode(v, { knowledgeCheckId: id }, code, now);
    if (!codeId) return fail('code');
    const signed = await guarded(async () => {
        await prisma.$transaction([
            prisma.expertSignCode.update({ where: { id: codeId }, data: { usedAt: now } }),
            // The newest signed check speaks for the game: a FAIL takes an older PASS down.
            prisma.expertKnowledgeCheck.updateMany({ where: { gameSlug: f.data.gameSlug, status: 'SIGNED' }, data: { status: 'SUPERSEDED', supersededAt: now, updatedAt: now } }),
            // Only the content the expert was shown: an edit in between (another expert) signs nothing.
            prisma.expertKnowledgeCheck.update({ where: { id, updatedAt: f.data.updatedAt }, data: { status: 'SIGNED', signedById: v.id, signCodeId: codeId, signedAt: now, updatedAt: now } }),
        ]);
        return ok(null);
    });
    if (!signed.ok) return signed;
    revalidateTag(KNOWLEDGE_CHECKED_TAG);
    return read(v, id);
}

/** An admin reports a new build of a game hosted elsewhere: the label goes off until a new check. */
export async function markKnowledgeNewBuild(v: Viewer, id: string): Promise<Result<KnowledgeView>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    const now = new Date();
    const moved = await prisma.expertKnowledgeCheck.updateMany({ where: { id, status: 'SIGNED' }, data: { status: 'SUPERSEDED', supersededAt: now, updatedAt: now } });
    if (!moved.count) return fail('invalid');
    revalidateTag(KNOWLEDGE_CHECKED_TAG);
    return read(v, id);
}
