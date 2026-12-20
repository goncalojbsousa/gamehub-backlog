/**
 * S4 · Expert workspace on the server: reads and every write of X1–X4. The
 * routes under /api/admin/expert/** are thin wrappers. Each write checks who
 * may do it (./auth), the pure rules (./rules), and the database checks the
 * important ones again (migration 20261223090000_expert_verification).
 */
import { Prisma } from '@prisma/client';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { playComboGames } from '@/src/data/playcombo-games';
import { parseQaGates } from '@/src/lib/studio/rules';
import { canWriteBriefs, hasConflict, isF1, type Viewer } from './auth';
import { hashSignCode, newSignCode } from './codes';
import { sendSignCode } from './mailer';
import { launchDefaults, softLaunchBoard, thresholdsForGame } from './soft-launch';
import { EXPERT_VERIFIED_TAG } from './verified';
import {
    PAYOUT, GATE_IDS, SIGN_CODE_TRIES, SIGN_CODE_TTL_MS, SIGN_CODES_PER_HOUR, REQ_KINDS,
    briefMissing, canExpand, changeAllowed, expertLabel, formProblems, gateBlockers, killKeys, nextBriefCode,
    nextRequirementCode, parseScores, requiredSignatures, versionLabel,
    type BriefFields, type ChangePatch, type Decision, type ErrorCode, type EvidenceKind, type GateId, type GateStatus,
    type Metrics, type ReqKind, type StopAction, type Verb,
} from './rules';
import type {
    BoardView, BriefSummary, BriefView, ChangeView, EvidenceView, GateView, Overview, SelfTrackView, VerificationSummary, VerificationView,
} from './types';
import type { z } from 'zod';
import type { decisionSchema, gateActionSchema, verificationCreateSchema, verificationEditSchema } from './rules';

export type Result<T> = { ok: true; data: T } | { ok: false; error: ErrorCode; status: number };
const ok = <T>(data: T): Result<T> => ({ ok: true, data });
const fail = (error: ErrorCode, status = 409): Result<never> => ({ ok: false, error, status });

/** A rule the database refused (a trigger or a check), as a plain conflict. */
async function guarded<T>(run: () => Promise<Result<T>>): Promise<Result<T>> {
    try {
        return await run();
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') return fail('open_change');
        if (error instanceof Prisma.PrismaClientKnownRequestError || error instanceof Prisma.PrismaClientUnknownRequestError) {
            console.warn('[expert] refused by the database:', error.message.split('\n').pop());
            return fail('invalid');
        }
        throw error;
    }
}

// ── names ──────────────────────────────────────────────────────────────────
async function names(ids: (string | null | undefined)[]): Promise<Map<string, string>> {
    const want = [...new Set(ids.filter((x): x is string => Boolean(x)))];
    if (!want.length) return new Map();
    const [users, experts] = await Promise.all([
        prisma.user.findMany({ where: { id: { in: want } }, select: { id: true, username: true, name: true } }),
        prisma.expert.findMany({ where: { userId: { in: want } }, select: { userId: true, field: true } }),
    ]);
    const field = new Map(experts.map((e) => [e.userId, e.field]));
    return new Map(
        users.map((u) => {
            const own = u.username?.trim() || u.name?.trim() || '';
            const safe = own && !own.includes('@') ? own.slice(0, 40) : '';
            const f = field.get(u.id);
            return [u.id, f ? `${safe ? `${safe} · ` : ''}${expertLabel(f)}` : safe || 'ADMIN'];
        }),
    );
}

// ── overview ───────────────────────────────────────────────────────────────
export async function overview(v: Viewer): Promise<Overview> {
    const [experts, briefs, forms, defaults, pendingChanges, verifiedRows, approved, tracks, studios] = await Promise.all([
        v.isAdmin ? prisma.expert.findMany({ orderBy: { invitedAt: 'desc' } }) : Promise.resolve([]),
        prisma.expertBrief.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { gates: { select: { status: true } } } }),
        prisma.expertVerification.findMany({ orderBy: { createdAt: 'desc' }, take: 100, include: { _count: { select: { signatures: true } } } }),
        launchDefaults(),
        prisma.expertChangeRequest.count({ where: { status: 'PENDING' } }),
        prisma.expertVerification.findMany({ where: { status: 'VERIFIED' }, select: { gameSlug: true } }),
        prisma.gameSubmission.findMany({ where: { status: 'APPROVED', gameSlug: { not: null } }, select: { gameSlug: true, title: true }, orderBy: { reviewedAt: 'desc' }, take: 100 }),
        prisma.expertGate.findMany({ where: { gameSlug: { not: null }, gate: 'G3' }, select: { gameSlug: true } }),
        v.isAdmin ? prisma.studio.findMany({ where: { status: 'ACTIVE' }, select: { id: true, name: true }, orderBy: { name: 'asc' }, take: 200 }) : Promise.resolve([]),
    ]);
    const users = experts.length ? await prisma.user.findMany({ where: { id: { in: experts.map((e) => e.userId) } }, select: { id: true, email: true, username: true, name: true } }) : [];
    const byId = new Map(users.map((u) => [u.id, u]));
    const verified = new Set(verifiedRows.map((r) => r.gameSlug));
    const titles = await formTitles(forms.map((f) => f.gameSlug));
    const tracked = new Set(tracks.map((t) => t.gameSlug));
    return {
        viewer: { id: v.id, name: v.name, isAdmin: v.isAdmin, expert: v.expert },
        experts: experts.map((e) => {
            const u = byId.get(e.userId);
            return {
                userId: e.userId,
                name: u?.username ?? u?.name ?? null,
                email: u?.email ?? '',
                field: e.field,
                tier: e.tier === 'F2' ? 'F2' : 'F1',
                invitedAt: e.invitedAt.toISOString(),
                revokedAt: e.revokedAt?.toISOString() ?? null,
            };
        }),
        briefs: briefs.map(briefSummary),
        verifications: forms.map((f) => formSummary(f, titles.get(f.gameSlug) ?? f.gameSlug, f._count.signatures)),
        selection: {
            verified: playComboGames.filter((g) => verified.has(g.id)).length,
            total: playComboGames.length,
            todo: playComboGames.filter((g) => !verified.has(g.id)).slice(0, 40).map((g) => ({ slug: g.id, title: g.title })),
        },
        studioGames: approved.map((a) => ({ slug: a.gameSlug!, title: a.title, track: tracked.has(a.gameSlug!) })),
        studios,
        defaults,
        pendingChanges,
    };
}

async function formTitles(slugs: string[]): Promise<Map<string, string>> {
    const out = new Map<string, string>();
    for (const slug of new Set(slugs)) out.set(slug, (await findAnyGame(slug))?.title ?? slug);
    return out;
}

function briefSummary(b: { id: string; code: string; title: string; major: number; minor: number; status: string; gameSlug: string | null; gates: { status: string }[] }): BriefSummary {
    return {
        id: b.id,
        code: b.code,
        title: b.title,
        version: versionLabel(b.major, b.minor),
        status: b.status as BriefSummary['status'],
        gameSlug: b.gameSlug,
        passedGates: b.gates.filter((g) => g.status === 'PASSED').length,
    };
}

function formSummary(f: { id: string; gameSlug: string; buildVersion: string; status: string; riskHigh: boolean; createdAt: Date }, title: string, signatures: number): VerificationSummary {
    return {
        id: f.id,
        gameSlug: f.gameSlug,
        gameTitle: title,
        buildVersion: f.buildVersion,
        status: f.status as VerificationSummary['status'],
        riskHigh: f.riskHigh,
        signatures,
        needed: requiredSignatures(f.riskHigh),
        createdAt: f.createdAt.toISOString(),
    };
}

// ── experts (admin) ────────────────────────────────────────────────────────
export async function inviteExpert(v: Viewer, input: { email: string; field: string; tier: 'F1' | 'F2' }): Promise<Result<{ userId: string }>> {
    const user = await prisma.user.findUnique({ where: { email: input.email }, select: { id: true } });
    if (!user) return fail('not_found', 404);
    await prisma.expert.upsert({
        where: { userId: user.id },
        create: { userId: user.id, field: input.field, tier: input.tier, invitedById: v.id },
        update: { field: input.field, tier: input.tier, invitedById: v.id, invitedAt: new Date(), revokedAt: null, revokedById: null },
    });
    return ok({ userId: user.id });
}

export async function toggleExpert(v: Viewer, userId: string, action: 'revoke' | 'restore'): Promise<Result<null>> {
    const row = await prisma.expert.findUnique({ where: { userId } });
    if (!row) return fail('not_found', 404);
    await prisma.expert.update({
        where: { userId },
        data: action === 'revoke' ? { revokedAt: new Date(), revokedById: v.id } : { revokedAt: null, revokedById: null },
    });
    return ok(null);
}

// ── X1 briefs ──────────────────────────────────────────────────────────────
export async function createBrief(v: Viewer, title: string): Promise<Result<{ id: string }>> {
    if (!canWriteBriefs(v)) return fail('forbidden', 403);
    const year = new Date().getFullYear() < 2027 ? 2027 : new Date().getFullYear();
    const defaults = await launchDefaults();
    for (let attempt = 0; attempt < 3; attempt++) {
        const existing = (await prisma.expertBrief.findMany({ where: { code: { startsWith: `G9-DB-${year}-` } }, select: { code: true } })).map((b) => b.code);
        try {
            const brief = await prisma.expertBrief.create({
                data: {
                    code: nextBriefCode(year, existing),
                    title,
                    authorId: v.id,
                    d1Pct: defaults.d1Pct,
                    d7Pct: defaults.d7Pct,
                    gates: { create: GATE_IDS.map((gate) => ({ gate, payoutPct: PAYOUT[gate] })) },
                },
            });
            return ok({ id: brief.id });
        } catch (error) {
            if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002')) throw error;
        }
    }
    return fail('invalid');
}

const briefInclude = {
    requirements: { orderBy: [{ code: 'asc' }] },
    changes: { orderBy: { createdAt: 'desc' } },
    gates: { include: { evidence: { orderBy: { createdAt: 'asc' } } } },
} satisfies Prisma.ExpertBriefInclude;
type BriefRow = Prisma.ExpertBriefGetPayload<{ include: typeof briefInclude }>;

export async function getBrief(v: Viewer, id: string): Promise<Result<BriefView>> {
    const b = await prisma.expertBrief.findUnique({ where: { id }, include: briefInclude });
    if (!b) return fail('not_found', 404);
    return ok(await briefView(v, b));
}

async function briefView(v: Viewer, b: BriefRow): Promise<BriefView> {
    const gates = [...b.gates].sort((x, y) => x.gate.localeCompare(y.gate));
    const who = await names([b.authorId, ...b.changes.map((c) => c.requestedById), ...gates.flatMap((g) => [g.expertById, g.adminById])]);
    const studio = b.studioId ? await prisma.studio.findUnique({ where: { id: b.studioId }, select: { name: true } }) : null;
    const ctx = await gateContext(b.gameSlug, false);
    const changes: ChangeView[] = b.changes.map((c) => ({
        id: c.id,
        reason: c.reason,
        patch: (c.patch ?? {}) as Record<string, unknown>,
        status: c.status as ChangeView['status'],
        requestedBy: c.requestedById ? who.get(c.requestedById) ?? null : null,
        mine: c.requestedById === v.id,
        createdAt: c.createdAt.toISOString(),
        toVersion: c.toMinor != null ? versionLabel(b.major, c.toMinor) : null,
    }));
    return {
        ...briefSummary(b),
        audience: b.audience,
        minDevice: b.minDevice,
        verbs: b.verbs as Verb[],
        loopSeconds: b.loopSeconds,
        loopText: b.loopText,
        extraKills: b.extraKills,
        d1Pct: b.d1Pct,
        d7Pct: b.d7Pct,
        studioId: b.studioId,
        studioName: studio?.name ?? null,
        author: b.authorId ? who.get(b.authorId) ?? null : null,
        lockedAt: b.lockedAt?.toISOString() ?? null,
        requirements: b.requirements.map((r) => ({ code: r.code, kind: r.code.split('-')[1] as ReqKind, text: r.text, owner: r.owner, retired: Boolean(r.retiredAt) })),
        changes,
        gates: gates.map((g, i) => gateView(g, who, { ...ctx, previousPassed: i === 0 || gates[i - 1].status === 'PASSED', briefLocked: b.status === 'LOCKED' })),
        submitted: Boolean(gates.find((g) => g.gate === 'G0')?.expertById),
    };
}

type GateRow = Prisma.ExpertGateGetPayload<{ include: { evidence: true } }>;
type GateCtx = Parameters<typeof gateBlockers>[2];

async function gateContext(slug: string | null, selfSent: boolean): Promise<Omit<GateCtx, 'previousPassed'>> {
    if (!slug) return { verified: false, lastDecision: null, selfSent, submissionApproved: false };
    const [verified, last, approved] = await Promise.all([
        prisma.expertVerification.count({ where: { gameSlug: slug, status: 'VERIFIED' } }),
        prisma.expertSoftLaunchDecision.findFirst({ where: { gameSlug: slug }, orderBy: [{ decidedAt: 'desc' }, { id: 'asc' }], select: { decision: true } }),
        selfSent ? prisma.gameSubmission.count({ where: { gameSlug: slug, status: 'APPROVED' } }) : Promise.resolve(0),
    ]);
    return { verified: verified > 0, lastDecision: (last?.decision as Decision) ?? null, selfSent, submissionApproved: approved > 0 };
}

function gateView(g: GateRow, who: Map<string, string>, ctx: GateCtx): GateView {
    const evidence: EvidenceView[] = g.evidence.map((e) => ({
        id: e.id,
        kind: e.kind as EvidenceKind,
        title: e.title,
        detail: e.detail,
        url: e.url,
        device: e.device,
        status: e.status as EvidenceView['status'],
        createdAt: e.createdAt.toISOString(),
    }));
    return {
        id: g.id,
        gate: g.gate as GateId,
        status: g.status as GateStatus,
        stopAction: (g.stopAction as StopAction) ?? null,
        note: g.note,
        expertBy: g.expertById ? who.get(g.expertById) ?? null : null,
        adminBy: g.adminById ? who.get(g.adminById) ?? null : null,
        passedAt: g.passedAt?.toISOString() ?? null,
        payoutPct: g.payoutPct,
        paidAt: g.paidAt?.toISOString() ?? null,
        evidence,
        blockers: g.status === 'PASSED' ? [] : gateBlockers(g.gate as GateId, evidence, ctx),
    };
}

/** Requirements of a draft as sent by the form: kept codes stay, new ones get the next code of their kind. */
function planRequirements(existing: { code: string }[], wanted: BriefFields['requirements']) {
    const codes = existing.map((r) => r.code);
    const keep = new Map<string, { text: string; owner: string }>();
    const add: { code: string; text: string; owner: string }[] = [];
    for (const r of wanted) {
        if (r.code && codes.includes(r.code)) keep.set(r.code, { text: r.text, owner: r.owner });
        else {
            const kind: ReqKind = r.kind ?? (r.code?.split('-')[1] as ReqKind) ?? 'GAME';
            const code = nextRequirementCode(REQ_KINDS.includes(kind) ? kind : 'GAME', [...codes, ...add.map((a) => a.code)]);
            add.push({ code, text: r.text, owner: r.owner });
        }
    }
    return { keep, add, drop: codes.filter((c) => !keep.has(c)) };
}

export async function saveDraft(v: Viewer, id: string, f: BriefFields): Promise<Result<BriefView>> {
    const b = await prisma.expertBrief.findUnique({ where: { id }, include: { requirements: true, gates: { where: { gate: 'G0' } } } });
    if (!b) return fail('not_found', 404);
    if (b.status !== 'DRAFT') return fail('locked');
    if (!(v.isAdmin || (isF1(v) && b.authorId === v.id))) return fail('forbidden', 403);
    if (f.studioId && !(await prisma.studio.count({ where: { id: f.studioId } }))) return fail('invalid', 400);
    const plan = planRequirements(b.requirements, f.requirements);
    return guarded(async () => {
        await prisma.$transaction([
            prisma.expertBrief.update({
                where: { id },
                data: {
                    title: f.title, audience: f.audience, minDevice: f.minDevice, verbs: f.verbs, loopSeconds: f.loopSeconds, loopText: f.loopText,
                    extraKills: f.extraKills, d1Pct: f.d1Pct, d7Pct: f.d7Pct, studioId: f.studioId, minor: b.minor + 1, updatedAt: new Date(),
                },
            }),
            prisma.expertRequirement.deleteMany({ where: { briefId: id, code: { in: plan.drop } } }),
            ...[...plan.keep].map(([code, r]) => prisma.expertRequirement.update({ where: { briefId_code: { briefId: id, code } }, data: r })),
            ...plan.add.map((r) => prisma.expertRequirement.create({ data: { briefId: id, ...r } })),
            // An edited draft must be sent to G0 again.
            prisma.expertGate.updateMany({ where: { briefId: id, gate: 'G0', status: { not: 'PASSED' } }, data: { expertById: null } }),
        ]);
        return getBrief(v, id);
    });
}

/** F1 expert signs the expert side of G0 ("Gửi chốt G0"). */
export async function submitG0(v: Viewer, id: string): Promise<Result<null>> {
    if (!isF1(v)) return fail('forbidden', 403);
    const b = await prisma.expertBrief.findUnique({ where: { id }, include: { _count: { select: { requirements: true } } } });
    if (!b) return fail('not_found', 404);
    if (b.status !== 'DRAFT') return fail('locked');
    if (briefMissing({ ...b, requirements: b._count.requirements }).length) return fail('not_ready');
    return guarded(async () => {
        await prisma.expertGate.updateMany({ where: { briefId: id, gate: 'G0' }, data: { expertById: v.id, status: 'PENDING', updatedAt: new Date() } });
        return ok(null);
    });
}

/** Admin locks the brief as 1.0 and passes G0, with the expert who sent it. */
export async function lockG0(v: Viewer, id: string): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    const b = await prisma.expertBrief.findUnique({ where: { id }, include: { gates: { where: { gate: 'G0' } }, _count: { select: { requirements: true } } } });
    if (!b) return fail('not_found', 404);
    if (b.status !== 'DRAFT') return fail('locked');
    const g0 = b.gates[0];
    if (!g0?.expertById) return fail('not_ready');
    if (g0.expertById === v.id) return fail('same_person');
    if (briefMissing({ ...b, requirements: b._count.requirements }).length) return fail('not_ready');
    return guarded(async () => {
        const now = new Date();
        await prisma.$transaction([
            prisma.expertBrief.update({ where: { id }, data: { status: 'LOCKED', major: 1, minor: 0, lockedAt: now, updatedAt: now } }),
            prisma.expertGate.update({ where: { id: g0.id }, data: { adminById: v.id, status: 'PASSED', passedAt: now, updatedAt: now } }),
        ]);
        return ok(null);
    });
}

export async function requestChange(v: Viewer, id: string, reason: string, patch: ChangePatch): Promise<Result<null>> {
    if (!canWriteBriefs(v)) return fail('forbidden', 403);
    const b = await prisma.expertBrief.findUnique({ where: { id }, include: { requirements: true, gates: { where: { gate: 'G1' } } } });
    if (!b) return fail('not_found', 404);
    if (b.status !== 'LOCKED') return fail('invalid');
    const allowed = changeAllowed(patch, (b.gates[0]?.status as GateStatus) ?? null);
    if (!allowed.ok) return fail(allowed.error);
    const live = new Set(b.requirements.filter((r) => !r.retiredAt).map((r) => r.code));
    if (patch.retire.some((c) => !live.has(c))) return fail('invalid', 400);
    if ((patch.d1Pct ?? b.d1Pct) < (patch.d7Pct ?? b.d7Pct)) return fail('invalid', 400);
    if (await prisma.expertChangeRequest.count({ where: { briefId: id, status: 'PENDING' } })) return fail('open_change');
    return guarded(async () => {
        await prisma.expertChangeRequest.create({ data: { briefId: id, reason, patch: patch as Prisma.InputJsonValue, requestedById: v.id } });
        return ok(null);
    });
}

/** Admin decides a change; an approved one is applied in the same transaction (doc 17 §4.3). */
export async function decideChange(v: Viewer, briefId: string, changeId: string, approve: boolean): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    const c = await prisma.expertChangeRequest.findUnique({ where: { id: changeId }, include: { brief: { include: { requirements: true, gates: { where: { gate: 'G1' } } } } } });
    if (!c || c.briefId !== briefId) return fail('not_found', 404);
    if (c.status !== 'PENDING') return fail('invalid');
    if (c.requestedById === v.id) return fail('same_person');
    const now = new Date();
    if (!approve) {
        await prisma.expertChangeRequest.update({ where: { id: changeId }, data: { status: 'REJECTED', decidedById: v.id, decidedAt: now } });
        return ok(null);
    }
    const b = c.brief;
    const patch = c.patch as unknown as ChangePatch;
    const add = Array.isArray(patch.add) ? patch.add : [];
    const retire = Array.isArray(patch.retire) ? patch.retire : [];
    const allowed = changeAllowed({ ...patch, add, retire }, (b.gates[0]?.status as GateStatus) ?? null);
    if (!allowed.ok) return fail(allowed.error);
    const toMinor = b.minor + 1;
    const codes = b.requirements.map((r) => r.code);
    const added = add.map((r) => {
        const code = nextRequirementCode(r.kind, codes);
        codes.push(code);
        return { briefId, code, text: r.text, owner: r.owner ?? '', sinceMinor: toMinor };
    });
    const fields: Prisma.ExpertBriefUpdateInput = {};
    for (const k of ['title', 'audience', 'minDevice', 'verbs', 'loopSeconds', 'loopText', 'extraKills', 'd1Pct', 'd7Pct'] as const) {
        if (patch[k] !== undefined) (fields as Record<string, unknown>)[k] = patch[k];
    }
    return guarded(async () => {
        await prisma.$transaction([
            prisma.expertChangeRequest.update({ where: { id: changeId }, data: { status: 'APPROVED', decidedById: v.id, decidedAt: now, toMinor } }),
            prisma.expertBrief.update({ where: { id: briefId }, data: { ...fields, minor: toMinor, updatedAt: now } }),
            ...added.map((r) => prisma.expertRequirement.create({ data: r })),
            ...(retire.length ? [prisma.expertRequirement.updateMany({ where: { briefId, code: { in: retire }, retiredAt: null }, data: { retiredAt: now } })] : []),
            prisma.expertChangeRequest.update({ where: { id: changeId }, data: { appliedAt: now } }),
        ]);
        return ok(null);
    });
}

/** Links the built game to a locked brief (not a change of the brief itself). */
export async function linkBriefGame(v: Viewer, id: string, gameSlug: string): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    if (!(await findAnyGame(gameSlug))) return fail('not_found', 404);
    return guarded(async () => {
        await prisma.expertBrief.update({ where: { id }, data: { gameSlug, updatedAt: new Date() } });
        return ok(null);
    });
}

// ── X2 gates ───────────────────────────────────────────────────────────────
export async function selfTrack(slug: string): Promise<Result<SelfTrackView>> {
    const gates = await prisma.expertGate.findMany({ where: { gameSlug: slug }, include: { evidence: { orderBy: { createdAt: 'asc' } } }, orderBy: { gate: 'asc' } });
    if (!gates.length) return fail('not_found', 404);
    const who = await names(gates.flatMap((g) => [g.expertById, g.adminById]));
    const ctx = await gateContext(slug, true);
    const title = (await findAnyGame(slug))?.title ?? slug;
    return ok({
        gameSlug: slug,
        title,
        gates: gates.map((g, i) => gateView(g, who, { ...ctx, previousPassed: i === 0 || gates[i - 1].status === 'PASSED' })),
    });
}

export async function openSelfTrack(v: Viewer, slug: string): Promise<Result<SelfTrackView>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    if (!(await prisma.gameSubmission.count({ where: { gameSlug: slug, status: 'APPROVED' } }))) return fail('approved');
    for (const gate of ['G3', 'G4'] as const) {
        const exists = await prisma.expertGate.count({ where: { gameSlug: slug, gate } });
        if (!exists) await prisma.expertGate.create({ data: { gameSlug: slug, gate } });
    }
    return selfTrack(slug);
}

type GateAction = z.infer<typeof gateActionSchema>;

export async function gateAction(v: Viewer, gateId: string, a: GateAction): Promise<Result<null>> {
    const g = await prisma.expertGate.findUnique({ where: { id: gateId }, include: { evidence: true, brief: { select: { status: true, gameSlug: true } } } });
    if (!g) return fail('not_found', 404);
    const now = new Date();
    if (a.action === 'paid') {
        if (!v.isAdmin) return fail('forbidden', 403);
        if (g.status !== 'PASSED' || g.payoutPct === 0 || g.paidAt) return fail('invalid');
        await prisma.expertGate.update({ where: { id: gateId }, data: { paidAt: now } });
        return ok(null);
    }
    if (g.status === 'PASSED') return fail('invalid');
    // Nobody adds evidence to, marks or signs a gate of their own studio's game.
    const gateSlug = g.briefId ? g.brief?.gameSlug ?? null : g.gameSlug;
    if (gateSlug && (await hasConflict(v.id, gateSlug))) return fail('conflict', 403);
    if (a.action === 'evidence') {
        return guarded(async () => {
            await prisma.expertGateEvidence.create({
                data: { gateId, kind: a.kind, title: a.title, detail: a.detail, url: a.url, device: a.kind === 'DEVICE' ? a.device : null, addedById: v.id },
            });
            return ok(null);
        });
    }
    if (!(v.isAdmin || isF1(v))) return fail('forbidden', 403);
    if (a.action === 'mark') {
        const ev = g.evidence.find((e) => e.id === a.evidenceId);
        if (!ev) return fail('not_found', 404);
        await prisma.expertGateEvidence.update({ where: { id: ev.id }, data: { status: a.status } });
        return ok(null);
    }
    if (a.action === 'changes') {
        if (g.gate === 'G1' && !a.stopAction) return fail('stop_rule');
        await prisma.expertGate.update({
            where: { id: gateId },
            data: { status: 'CHANGES', note: a.note, stopAction: g.gate === 'G1' ? a.stopAction : null, expertById: null, adminById: null, updatedAt: now },
        });
        return ok(null);
    }
    // approve: G0 goes through submit/lock of the brief.
    if (g.gate === 'G0') return fail('invalid');
    const siblings = await prisma.expertGate.findMany({ where: g.briefId ? { briefId: g.briefId } : { gameSlug: g.gameSlug }, select: { gate: true, status: true } });
    const prev = GATE_IDS[GATE_IDS.indexOf(g.gate as GateId) - 1];
    const prevRow = siblings.find((s) => s.gate === prev);
    const ctx = await gateContext(gateSlug, !g.briefId);
    const blockers = gateBlockers(
        g.gate as GateId,
        g.evidence.map((e) => ({ kind: e.kind as EvidenceKind, status: e.status as 'OK', device: e.device })),
        { ...ctx, previousPassed: g.briefId ? prevRow?.status === 'PASSED' : g.gate === 'G3' || prevRow?.status === 'PASSED', briefLocked: g.brief?.status === 'LOCKED' },
    );
    if (blockers.length) return fail(blockers[0]);
    // One person signs one side: an admin who is also an F1 expert still needs a second person.
    const side: 'expert' | 'admin' | null =
        v.isAdmin && !g.adminById && g.expertById !== v.id ? 'admin' : isF1(v) && !g.expertById && g.adminById !== v.id ? 'expert' : null;
    if (!side) return fail('same_person');
    const expertById = side === 'expert' ? v.id : g.expertById;
    const adminById = side === 'admin' ? v.id : g.adminById;
    const both = Boolean(expertById && adminById);
    return guarded(async () => {
        await prisma.expertGate.update({
            where: { id: gateId },
            data: { expertById, adminById, status: both ? 'PASSED' : 'PENDING', passedAt: both ? now : null, stopAction: null, updatedAt: now },
        });
        return ok(null);
    });
}

// ── X3 verification forms ──────────────────────────────────────────────────
type CreateForm = z.infer<typeof verificationCreateSchema>;
type EditForm = z.infer<typeof verificationEditSchema>;

export async function createVerification(v: Viewer, input: CreateForm): Promise<Result<{ id: string }>> {
    if (!v.expert) return fail('forbidden', 403);
    if (!(await findAnyGame(input.gameSlug))) return fail('not_found', 404);
    if (await hasConflict(v.id, input.gameSlug)) return fail('conflict', 403);
    if (input.briefId && !(await prisma.expertBrief.count({ where: { id: input.briefId } }))) return fail('not_found', 404);
    const sub = await prisma.gameSubmission.findFirst({ where: { gameSlug: input.gameSlug }, select: { qaGates: true } });
    const f = await prisma.expertVerification.create({
        data: { ...input, commitments: (sub ? parseQaGates(sub.qaGates) : {}) as Prisma.InputJsonValue, createdById: v.id },
    });
    return ok({ id: f.id });
}

export async function getVerification(v: Viewer, id: string): Promise<Result<VerificationView>> {
    const f = await prisma.expertVerification.findUnique({
        where: { id },
        include: { signatures: { orderBy: { signedAt: 'asc' } }, brief: { select: { code: true, extraKills: true } }, codes: { where: { userId: v.id, usedAt: null }, orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (!f) return fail('not_found', 404);
    const game = await findAnyGame(f.gameSlug);
    const catalog = await prisma.catalogGame.findUnique({ where: { slug: f.gameSlug }, select: { studio: { select: { name: true } } } });
    const experts = await prisma.expert.findMany({ where: { userId: { in: f.signatures.map((s) => s.expertId) } }, select: { userId: true, field: true } });
    const field = new Map(experts.map((e) => [e.userId, e.field]));
    const commitments = parseQaGates(f.commitments);
    const scores = parseScores(f.scores);
    const code = f.codes[0];
    return ok({
        ...formSummary(f, game?.title ?? f.gameSlug, f.signatures.length),
        gameUrl: game?.url ?? null,
        gameImage: game?.image ?? null,
        briefId: f.briefId,
        briefCode: f.brief?.code ?? null,
        extraKills: f.brief?.extraKills ?? [],
        buildHash: f.buildHash,
        devices: f.devices,
        playtesters: f.playtesters,
        commitments,
        killHits: f.killHits,
        scores,
        note: f.note,
        studioName: catalog?.studio?.name ?? null,
        verifiedAt: f.verifiedAt?.toISOString() ?? null,
        signers: f.signatures.map((s) => ({ label: expertLabel(field.get(s.expertId) ?? 'chuyên môn'), signedAt: s.signedAt.toISOString(), isYou: s.expertId === v.id })),
        problems: formProblems({ commitments, killHits: f.killHits, scores, playtesters: f.playtesters }),
        youSigned: f.signatures.some((s) => s.expertId === v.id),
        codePending: Boolean(code && code.expiresAt > new Date() && code.attempts < SIGN_CODE_TRIES),
    });
}

export async function editVerification(v: Viewer, id: string, e: EditForm): Promise<Result<VerificationView>> {
    if (!v.expert) return fail('forbidden', 403);
    const f = await prisma.expertVerification.findUnique({ where: { id }, include: { _count: { select: { signatures: true } }, brief: { select: { extraKills: true } } } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'DRAFT' && f.status !== 'CHANGES') return fail('invalid');
    if (f._count.signatures) return fail('signed');
    if (await hasConflict(v.id, f.gameSlug)) return fail('conflict', 403);
    if (e.killHits && e.killHits.some((k) => !killKeys(f.brief?.extraKills ?? []).includes(k))) return fail('invalid', 400);
    const data: Prisma.ExpertVerificationUpdateInput = { updatedAt: new Date() };
    if (e.devices !== undefined) data.devices = e.devices;
    if (e.riskHigh !== undefined) data.riskHigh = e.riskHigh;
    if (e.playtesters !== undefined) data.playtesters = e.playtesters;
    if (e.commitments) data.commitments = { ...parseQaGates(f.commitments), ...e.commitments };
    if (e.killHits) data.killHits = [...new Set(e.killHits)];
    if (e.scores) data.scores = { ...parseScores(f.scores), ...e.scores };
    if (e.note !== undefined) data.note = e.note;
    return guarded(async () => {
        await prisma.expertVerification.update({ where: { id }, data });
        return getVerification(v, id);
    });
}

export async function sendCode(v: Viewer, id: string): Promise<Result<{ minutes: number }>> {
    if (!v.expert) return fail('forbidden', 403);
    const f = await prisma.expertVerification.findUnique({ where: { id }, include: { signatures: { select: { expertId: true } } } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'DRAFT' && f.status !== 'CHANGES') return fail('invalid');
    if (f.signatures.some((s) => s.expertId === v.id)) return fail('signed');
    if (await hasConflict(v.id, f.gameSlug)) return fail('conflict', 403);
    if (formProblems({ commitments: parseQaGates(f.commitments), killHits: f.killHits, scores: parseScores(f.scores), playtesters: f.playtesters }).length) return fail('not_ready');
    const hour = new Date(Date.now() - 60 * 60_000);
    if ((await prisma.expertSignCode.count({ where: { userId: v.id, createdAt: { gte: hour } } })) >= SIGN_CODES_PER_HOUR) return fail('invalid', 429);
    const code = newSignCode();
    const now = new Date();
    await prisma.$transaction([
        // A new code ends the older ones of the same person for the same form.
        prisma.expertSignCode.updateMany({ where: { verificationId: id, userId: v.id, usedAt: null }, data: { attempts: SIGN_CODE_TRIES } }),
        prisma.expertSignCode.create({ data: { verificationId: id, userId: v.id, codeHash: hashSignCode(id, v.id, code), createdAt: now, expiresAt: new Date(now.getTime() + SIGN_CODE_TTL_MS) } }),
    ]);
    const title = (await findAnyGame(f.gameSlug))?.title ?? f.gameSlug;
    const sent = await sendSignCode({ to: v.email, code, gameTitle: title, buildVersion: f.buildVersion, minutes: SIGN_CODE_TTL_MS / 60_000 });
    return sent ? ok({ minutes: SIGN_CODE_TTL_MS / 60_000 }) : fail('mail', 503);
}

export async function signWithCode(v: Viewer, id: string, code: string): Promise<Result<{ verified: boolean }>> {
    if (!v.expert) return fail('forbidden', 403);
    const f = await prisma.expertVerification.findUnique({ where: { id }, include: { signatures: { select: { expertId: true } } } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'DRAFT' && f.status !== 'CHANGES') return fail('invalid');
    if (f.signatures.some((s) => s.expertId === v.id)) return fail('signed');
    const now = new Date();
    const live = await prisma.expertSignCode.findFirst({
        where: { verificationId: id, userId: v.id, usedAt: null, expiresAt: { gt: now }, attempts: { lt: SIGN_CODE_TRIES } },
        orderBy: { createdAt: 'desc' },
    });
    if (!live) return fail('code');
    if (live.codeHash !== hashSignCode(id, v.id, code)) {
        await prisma.expertSignCode.update({ where: { id: live.id }, data: { attempts: { increment: 1 } } });
        return fail('code');
    }
    const needed = requiredSignatures(f.riskHigh);
    const verified = f.signatures.length + 1 >= needed;
    return guarded(async () => {
        await prisma.$transaction(async (tx) => {
            await tx.expertSignCode.update({ where: { id: live.id }, data: { usedAt: now } });
            await tx.expertSignature.create({ data: { verificationId: id, expertId: v.id, codeId: live.id, signedAt: now } });
            if (verified) {
                // The new build replaces the one players see now.
                await tx.expertVerification.updateMany({ where: { gameSlug: f.gameSlug, status: 'VERIFIED', id: { not: id } }, data: { status: 'SUPERSEDED', supersededAt: now } });
                await tx.expertVerification.update({ where: { id }, data: { status: 'VERIFIED', verifiedAt: now, updatedAt: now } });
            }
        });
        if (verified) revalidateTag(EXPERT_VERIFIED_TAG);
        return ok({ verified });
    });
}

/** "Cần sửa · gửi studio": the signatures so far are dropped and the form reopens. */
export async function askChanges(v: Viewer, id: string, note: string): Promise<Result<null>> {
    // Dropping every signature is a reviewer's call: admin or F1, never someone of the game's own studio.
    if (!(v.isAdmin || isF1(v))) return fail('forbidden', 403);
    const f = await prisma.expertVerification.findUnique({ where: { id }, select: { status: true, gameSlug: true } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'DRAFT' && f.status !== 'CHANGES') return fail('invalid');
    if (await hasConflict(v.id, f.gameSlug)) return fail('conflict', 403);
    return guarded(async () => {
        await prisma.$transaction([
            prisma.expertSignature.deleteMany({ where: { verificationId: id } }),
            prisma.expertVerification.update({ where: { id }, data: { status: 'CHANGES', note, updatedAt: new Date() } }),
        ]);
        return ok(null);
    });
}

/** A new build is out: the badge goes off until a new form is verified. */
export async function markNewBuild(v: Viewer, id: string): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    const f = await prisma.expertVerification.findUnique({ where: { id }, select: { status: true } });
    if (!f) return fail('not_found', 404);
    if (f.status !== 'VERIFIED') return fail('invalid');
    await prisma.expertVerification.update({ where: { id }, data: { status: 'SUPERSEDED', supersededAt: new Date() } });
    revalidateTag(EXPERT_VERIFIED_TAG);
    return ok(null);
}

// ── X4 soft launch ─────────────────────────────────────────────────────────
async function trialStart(slug: string): Promise<{ title: string; start: Date } | null> {
    const game = await prisma.catalogGame.findUnique({ where: { slug }, select: { title: true, trialStartedAt: true } });
    if (game) return { title: game.title, start: game.trialStartedAt };
    const brief = await prisma.expertBrief.findFirst({ where: { gameSlug: slug, status: 'LOCKED' }, select: { title: true, gates: { where: { gate: 'G3' }, select: { passedAt: true } } } });
    const g3 = brief?.gates[0]?.passedAt;
    return brief && g3 ? { title: brief.title, start: g3 } : null;
}

export async function board(slug: string): Promise<Result<BoardView>> {
    const t = await trialStart(slug);
    if (!t) return fail('not_found', 404);
    const b = await softLaunchBoard(slug, t.title, t.start);
    return ok({ ...b, decisions: b.decisions.map((d) => ({ id: d.id, decision: d.decision, reason: d.reason, decidedAt: d.decidedAt, decidedBy: d.decidedBy })) });
}

export async function decide(v: Viewer, input: z.infer<typeof decisionSchema>): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    const t = await trialStart(input.slug);
    if (!t) return fail('not_found', 404);
    const b = await softLaunchBoard(input.slug, t.title, t.start);
    // Crash-free typed by hand only while the game does not report errors through g9k.js.
    const metrics: Metrics = { ...b.metrics, crashFreePct: b.crashAuto ? b.metrics.crashFreePct : input.manual.crashFreePct, likePct: input.manual.likePct };
    const { thresholds, briefId } = await thresholdsForGame(input.slug);
    // 300 plays and 7 days before a game may expand: a smaller sample is a coin toss.
    if (input.decision === 'EXPAND' && !b.enoughPlayers) return fail('sample');
    if (input.decision === 'EXPAND' && !canExpand(metrics, thresholds)) return fail('thresholds');
    return guarded(async () => {
        await prisma.expertSoftLaunchDecision.create({
            data: {
                gameSlug: input.slug, briefId, decision: input.decision, reason: input.reason,
                metrics: metrics as unknown as Prisma.InputJsonValue, thresholds: thresholds as unknown as Prisma.InputJsonValue,
                players: b.players, plays: b.plays, fromDay: new Date(`${b.from}T00:00:00.000Z`), toDay: new Date(`${b.to}T00:00:00.000Z`), decidedById: v.id,
            },
        });
        return ok(null);
    });
}

export async function setDefaults(v: Viewer, d: { d1Pct: number; d7Pct: number }): Promise<Result<null>> {
    if (!v.isAdmin) return fail('forbidden', 403);
    await prisma.expertLaunchDefaults.upsert({ where: { id: 1 }, create: { id: 1, ...d, updatedById: v.id }, update: { ...d, updatedById: v.id, updatedAt: new Date() } });
    return ok(null);
}
