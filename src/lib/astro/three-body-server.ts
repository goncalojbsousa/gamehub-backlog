/**
 * Tuần lễ Ba Vật Thể on the server (docs/nghiep-vu/27-tuan-le-ba-vat-the.md).
 *
 *  - A lab run: the page sends the starting bodies only; the server checks them against the preset
 *    and works the outcome out again itself with the same integrator (src/lib/astro/three-body.ts).
 *  - Missions (LAB, LIGHT, FERMI) are written only during the week; the database checks the week
 *    with its own clock and wants the proof (a run, an answer). The badge counts these rows.
 *  - Fermi answers: the player's own words, one per player alone and one per group; only their
 *    author and the members of that group read them. Never public, never scored.
 * No auth imports (routes resolve the player and pass the id in).
 */

import { prisma } from '@/src/lib/prisma';
import { checkBodies, coldBlockBodies, COLD_BLOCK, PRESETS, roundBodies, runAll, startBodies, type BodyInit, type Outcome, type PresetId } from './three-body';
import { cleanAnswer } from './fermi';
import { inWeek, STEPS, type Step } from '@/src/lib/events/three-body-week';

export class ThreeBodyError extends Error {
    constructor(
        public code: 'tb.invalid' | 'tb.limit' | 'tb.not_member' | 'tb.empty' | 'tb.window',
        public status: number
    ) {
        super(code);
    }
}

const dbCode = (error: unknown) => String((error as { message?: string })?.message ?? '').match(/(three_body_[a-z]+|fermi_answer)\.[a-z_]+/)?.[0] ?? null;

async function isMember(groupId: string, playerId: string): Promise<boolean> {
    const m = await prisma.friendGroupMember.findUnique({ where: { groupId_playerId: { groupId, playerId } }, select: { playerId: true } });
    return Boolean(m);
}

/** Record a mission when the week is on (by the server's clock, then the database's). Quietly nothing otherwise. */
async function markStep(playerId: string, step: Step, now: Date): Promise<boolean> {
    if (!inWeek(now)) return false;
    try {
        await prisma.$executeRaw`INSERT INTO "ThreeBodyStep" ("playerId", "step") VALUES (${playerId}::uuid, ${step}) ON CONFLICT DO NOTHING`;
        return true;
    } catch (error) {
        if (dbCode(error)?.startsWith('three_body_step.')) return false;
        throw error;
    }
}

export interface RunSaved {
    id: number;
    outcome: Outcome;
    t: number;
    /** The LAB mission counted now (the week is on). */
    step: boolean;
    /** Khối Lạnh steered to the Sun: the COMET mission and "1 mảnh kế hoạch" of the campaign. */
    piece: boolean;
}

/** Khối Lạnh: the page sends the date its start was built for, the aim and the speed; the server builds the bodies. */
export interface ColdAim {
    at: string;
    angle: number;
    speed: number;
}

export function coldStart(aim: ColdAim, now: Date): BodyInit[] | null {
    const at = Date.parse(aim.at);
    const { aim: A, speed: S } = COLD_BLOCK;
    // The page's start is today's Jupiter: allow a page left open for a while, not a made-up date.
    if (!Number.isFinite(at) || Math.abs(at - now.getTime()) > 3 * 86_400_000) return null;
    if (!(aim.angle >= A.min && aim.angle <= A.max && aim.speed >= S.min && aim.speed <= S.max)) return null;
    return coldBlockBodies(new Date(at), aim.angle, aim.speed);
}

export async function saveRun(playerId: string, preset: PresetId, raw: unknown, now: Date = new Date(), aim?: ColdAim): Promise<RunSaved> {
    const checked = preset === 'cold-block' ? (aim ? coldStart(aim, now) : null) : checkBodies(preset, raw);
    if (!checked) throw new ThreeBodyError('tb.invalid', 400);
    // Khối Lạnh is not rounded: its pass by Jupiter is sensitive, and the page ran these exact numbers.
    const bodies = preset === 'cold-block' ? checked : roundBodies(startBodies(preset, checked));
    const result = runAll(PRESETS[preset], bodies, 60);
    let id: bigint;
    try {
        const rows = await prisma.$queryRaw<Array<{ id: bigint }>>`
            INSERT INTO "ThreeBodyRun" ("playerId", "preset", "bodies", "outcome", "simTime")
            VALUES (${playerId}::uuid, ${preset}, ${JSON.stringify(bodies)}::jsonb, ${result.outcome}, ${result.t})
            RETURNING "id"`;
        id = rows[0].id;
    } catch (error) {
        if (dbCode(error) === 'three_body_run.limit') throw new ThreeBodyError('tb.limit', 429);
        throw error;
    }
    const step = await markStep(playerId, 'LAB', now);
    const piece = result.outcome === 'comet';
    if (piece) await markStep(playerId, 'COMET', now);
    return { id: Number(id), outcome: result.outcome, t: result.t, step, piece };
}

export async function markLight(playerId: string, now: Date = new Date()): Promise<{ step: boolean }> {
    return { step: await markStep(playerId, 'LIGHT', now) };
}

export interface FermiLine {
    nickname: string | null;
    body: string;
    mine: boolean;
    updatedAt: string;
}

export interface FermiView {
    mine: string | null;
    /** The group's answers (members only), newest first; empty when answering alone. */
    group: FermiLine[];
}

export async function readFermi(playerId: string, groupId: string | null): Promise<FermiView> {
    if (groupId && !(await isMember(groupId, playerId))) throw new ThreeBodyError('tb.not_member', 403);
    const mine = await prisma.fermiAnswer.findFirst({ where: { playerId, groupId }, select: { body: true } });
    if (!groupId) return { mine: mine?.body ?? null, group: [] };
    const [rows, members] = await Promise.all([
        prisma.fermiAnswer.findMany({
            where: { groupId, OR: [{ hidden: false }, { playerId }] },
            orderBy: { updatedAt: 'desc' },
            take: 50,
            select: { playerId: true, body: true, updatedAt: true },
        }),
        prisma.friendGroupMember.findMany({ where: { groupId }, select: { playerId: true, nickname: true } }),
    ]);
    const nick = new Map(members.map((m) => [m.playerId, m.nickname]));
    return {
        mine: mine?.body ?? null,
        // A member who left keeps no name here.
        group: rows.map((r) => ({ nickname: nick.get(r.playerId) ?? null, body: r.body, mine: r.playerId === playerId, updatedAt: r.updatedAt.toISOString() })),
    };
}

export async function saveFermi(playerId: string, groupId: string | null, text: string, now: Date = new Date()): Promise<{ body: string; step: boolean }> {
    const body = cleanAnswer(text);
    if (!body) throw new ThreeBodyError('tb.empty', 400);
    if (groupId && !(await isMember(groupId, playerId))) throw new ThreeBodyError('tb.not_member', 403);
    const existing = await prisma.fermiAnswer.findFirst({ where: { playerId, groupId }, select: { id: true } });
    try {
        if (existing) await prisma.fermiAnswer.update({ where: { id: existing.id }, data: { body } });
        else await prisma.fermiAnswer.create({ data: { playerId, groupId, body } });
    } catch (error) {
        if (dbCode(error) === 'fermi_answer.not_member') throw new ThreeBodyError('tb.not_member', 403);
        throw error;
    }
    return { body, step: await markStep(playerId, 'FERMI', now) };
}

/** The missions the player has done this week. */
export async function weekSteps(playerId: string): Promise<Step[]> {
    const rows = await prisma.threeBodyStep.findMany({ where: { playerId }, select: { step: true } });
    return STEPS.filter((s) => rows.some((r) => r.step === s));
}

// ── For the campaign "Bốn tín hiệu" (docs/nghiep-vu/27 mục 6) ─────────────────

/** The mission key of "Lái Khối Lạnh" (a "ThreeBodyStep" row; also any run with outcome 'comet'). */
export const COLD_BLOCK_STEP = 'COMET' as const;

/**
 * True once the player steered Khối Lạnh to the Sun (a run of preset 'cold-block' whose outcome the
 * server worked out as 'comet'), at or after `since` when given. The campaign counts it as
 * "1 mảnh kế hoạch".
 */
export async function coldBlockSteered(playerId: string, since?: Date): Promise<boolean> {
    const row = await prisma.threeBodyRun
        .findFirst({ where: { playerId, preset: 'cold-block', outcome: 'comet', ...(since ? { createdAt: { gte: since } } : {}) }, select: { id: true } })
        .catch(() => null);
    return Boolean(row);
}

/** Players among `playerIds` who steered Khối Lạnh (for a group's count). */
export async function coldBlockPilots(playerIds: readonly string[], since?: Date): Promise<Set<string>> {
    if (!playerIds.length) return new Set();
    const rows = await prisma.threeBodyRun
        .findMany({ where: { playerId: { in: [...playerIds] }, preset: 'cold-block', outcome: 'comet', ...(since ? { createdAt: { gte: since } } : {}) }, select: { playerId: true }, distinct: ['playerId'] })
        .catch(() => []);
    return new Set(rows.map((r) => r.playerId));
}

/** "Nhà quỹ đạo": all four missions of the week. */
export async function hasOrbitKeeper(playerId: string): Promise<boolean> {
    return (await stepCount(playerId)) >= STEPS.length;
}

/** Players among `playerIds` who have "Nhà quỹ đạo". */
export async function orbitKeepers(playerIds: readonly string[]): Promise<Set<string>> {
    if (!playerIds.length) return new Set();
    const rows = await prisma.threeBodyStep
        .groupBy({ by: ['playerId'], where: { playerId: { in: [...playerIds] } }, _count: { step: true } })
        .catch(() => []);
    return new Set(rows.filter((r) => r._count.step >= STEPS.length).map((r) => r.playerId));
}

/** Badge input: missions done (0 before the migration is applied). */
export async function stepCount(playerId: string): Promise<number> {
    return prisma.threeBodyStep.count({ where: { playerId } }).catch(() => 0);
}

// ── Share card ──────────────────────────────────────────────────────────────

export async function shareableRun(playerId: string, runId: number): Promise<boolean> {
    const row = await prisma.threeBodyRun.findUnique({ where: { id: BigInt(runId) }, select: { playerId: true } });
    return row?.playerId === playerId;
}

export interface OrbitCardData {
    preset: PresetId;
    bodies: BodyInit[];
    outcome: Outcome;
}

export async function orbitOf(runId: number | null): Promise<OrbitCardData | null> {
    if (!runId || runId < 1) return null;
    const row = await prisma.threeBodyRun.findUnique({ where: { id: BigInt(runId) }, select: { preset: true, bodies: true, outcome: true } });
    if (!row || !(row.preset in PRESETS)) return null;
    const preset = row.preset as PresetId;
    const bodies = checkBodies(preset, row.bodies);
    return bodies ? { preset, bodies, outcome: row.outcome as Outcome } : null;
}
