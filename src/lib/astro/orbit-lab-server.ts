/**
 * Phòng thí nghiệm quỹ đạo on the server (docs/nghiep-vu/27-phong-thi-nghiem-quy-dao.md).
 *
 *  - A lab run: the page sends the starting bodies only; the server checks them against the preset
 *    and works the outcome out again itself with the same integrator (src/lib/astro/orbit-sim.ts).
 *  - Badge steps (LAB, LIGHT) are written only from 03 to 10/01/2027 (Vietnam time); the database
 *    checks the window with its own clock and wants a run for LAB. "Nhà quỹ đạo" counts these rows.
 * No auth imports (routes resolve the player and pass the id in).
 */

import { prisma } from '@/src/lib/prisma';
import { checkBodies, PRESETS, roundBodies, runAll, startBodies, type BodyInit, type Outcome, type PresetId } from './orbit-sim';
import { inWindow, STEPS, type Step } from './orbit-lab-window';

export class OrbitLabError extends Error {
    constructor(
        public code: 'tb.invalid' | 'tb.limit',
        public status: number
    ) {
        super(code);
    }
}

const dbCode = (error: unknown) => String((error as { message?: string })?.message ?? '').match(/orbit_lab_[a-z]+\.[a-z_]+/)?.[0] ?? null;

/** Record a step when the window is open (by the server's clock, then the database's). Quietly nothing otherwise. */
async function markStep(playerId: string, step: Step, now: Date): Promise<boolean> {
    if (!inWindow(now)) return false;
    try {
        await prisma.$executeRaw`INSERT INTO "OrbitLabStep" ("playerId", "step") VALUES (${playerId}::uuid, ${step}) ON CONFLICT DO NOTHING`;
        return true;
    } catch (error) {
        if (dbCode(error)?.startsWith('orbit_lab_step.')) return false;
        throw error;
    }
}

export interface RunSaved {
    id: number;
    outcome: Outcome;
    t: number;
    /** The LAB step counted now (the window is open). */
    step: boolean;
}

export async function saveRun(playerId: string, preset: PresetId, raw: unknown, now: Date = new Date()): Promise<RunSaved> {
    const checked = checkBodies(preset, raw);
    if (!checked) throw new OrbitLabError('tb.invalid', 400);
    const bodies = roundBodies(startBodies(checked));
    const result = runAll(PRESETS[preset], bodies, 60);
    let id: bigint;
    try {
        const rows = await prisma.$queryRaw<Array<{ id: bigint }>>`
            INSERT INTO "OrbitLabRun" ("playerId", "preset", "bodies", "outcome", "simTime")
            VALUES (${playerId}::uuid, ${preset}, ${JSON.stringify(bodies)}::jsonb, ${result.outcome}, ${result.t})
            RETURNING "id"`;
        id = rows[0].id;
    } catch (error) {
        if (dbCode(error) === 'orbit_lab_run.limit') throw new OrbitLabError('tb.limit', 429);
        throw error;
    }
    const step = await markStep(playerId, 'LAB', now);
    return { id: Number(id), outcome: result.outcome, t: result.t, step };
}

export async function markLight(playerId: string, now: Date = new Date()): Promise<{ step: boolean }> {
    return { step: await markStep(playerId, 'LIGHT', now) };
}

/** The badge steps this player has done. */
export async function windowSteps(playerId: string): Promise<Step[]> {
    const rows = await prisma.orbitLabStep.findMany({ where: { playerId }, select: { step: true } });
    return STEPS.filter((s) => rows.some((r) => r.step === s));
}

/** Badge input: steps done (0 before the migration is applied). */
export async function stepCount(playerId: string): Promise<number> {
    return prisma.orbitLabStep.count({ where: { playerId } }).catch(() => 0);
}

// ── For the campaign "Mùa Giáng Sinh" (/events/christmas-season), chapter 3 "Theo ngôi sao · 03/01" (docs/nghiep-vu/27, mục 5) ──

/**
 * True once the player has the badge "Nhà quỹ đạo" (id 'orbitKeeper'): both steps, LAB and LIGHT,
 * done from 03 to 10/01/2027. False before the migration is applied.
 *
 *     hasOrbitKeeperBadge(playerId: string): Promise<boolean>
 */
export async function hasOrbitKeeperBadge(playerId: string): Promise<boolean> {
    return (await stepCount(playerId)) >= STEPS.length;
}

/** The same for many players (a group's members): the ids that have the badge. */
export async function orbitKeeperBadgeHolders(playerIds: readonly string[]): Promise<Set<string>> {
    if (!playerIds.length) return new Set();
    const rows = await prisma.orbitLabStep
        .groupBy({ by: ['playerId'], where: { playerId: { in: [...playerIds] } }, _count: { step: true } })
        .catch(() => []);
    return new Set(rows.filter((r) => r._count.step >= STEPS.length).map((r) => r.playerId));
}

// ── Share card ──────────────────────────────────────────────────────────────

export async function shareableRun(playerId: string, runId: number): Promise<boolean> {
    const row = await prisma.orbitLabRun.findUnique({ where: { id: BigInt(runId) }, select: { playerId: true } });
    return row?.playerId === playerId;
}

export interface OrbitCardData {
    preset: PresetId;
    bodies: BodyInit[];
    outcome: Outcome;
}

export async function orbitOf(runId: number | null): Promise<OrbitCardData | null> {
    if (!runId || runId < 1) return null;
    const row = await prisma.orbitLabRun.findUnique({ where: { id: BigInt(runId) }, select: { preset: true, bodies: true, outcome: true } });
    if (!row || !(row.preset in PRESETS)) return null;
    const preset = row.preset as PresetId;
    const bodies = checkBodies(preset, row.bodies);
    return bodies ? { preset, bodies, outcome: row.outcome as Outcome } : null;
}
