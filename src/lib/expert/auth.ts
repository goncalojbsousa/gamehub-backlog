/**
 * S4 · Who may do what in the expert workspace. Checked on the server for
 * every request; AuthRole stays USER | ADMIN and experts live in their own
 * table (docs/nghiep-vu/17-tien-si-xac-nhan-game.md §1).
 */
import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import type { Tier } from './rules';

export interface Viewer {
    id: string;
    email: string;
    name: string | null;
    isAdmin: boolean;
    /** Set while the person is an active expert. */
    expert: { field: string; tier: Tier } | null;
}

/** The signed-in person with their admin and expert standing, or null. */
export async function currentViewer(): Promise<Viewer | null> {
    const session = await auth();
    const id = session?.user?.id;
    if (!id) return null;
    const [user, expert] = await Promise.all([
        prisma.user.findUnique({ where: { id }, select: { role: true, email: true, name: true, username: true, isBanned: true } }),
        prisma.expert.findUnique({ where: { userId: id }, select: { field: true, tier: true, revokedAt: true } }),
    ]);
    // A banned account reads nothing here either, not only writes nothing.
    if (!user || user.isBanned) return null;
    return {
        id,
        email: user.email ?? '',
        name: user.username ?? user.name ?? null,
        isAdmin: user.role === 'ADMIN',
        expert: expert && !expert.revokedAt ? { field: expert.field, tier: expert.tier === 'F2' ? 'F2' : 'F1' } : null,
    };
}

const deny = (status: 401 | 403) => NextResponse.json({ error: status === 401 ? 'unauthorized' : 'forbidden' }, { status });

/** An admin or an active expert, or the 401/403 response to return instead. */
export async function requireExpertOrAdmin(): Promise<Viewer | NextResponse> {
    const v = await currentViewer();
    if (!v) return deny(401);
    return v.isAdmin || v.expert ? v : deny(403);
}

/** An active expert (any tier). */
export async function requireExpert(): Promise<Viewer | NextResponse> {
    const v = await currentViewer();
    if (!v) return deny(401);
    return v.expert ? v : deny(403);
}

export async function requireAdminViewer(): Promise<Viewer | NextResponse> {
    const v = await currentViewer();
    if (!v) return deny(401);
    return v.isAdmin ? v : deny(403);
}

export const isF1 = (v: Viewer) => v.expert?.tier === 'F1';

/** May this person write and lock briefs: an F1 expert or an admin. */
export const canWriteBriefs = (v: Viewer) => isF1(v) || v.isAdmin;

/** Conflict of interest: an expert who belongs to the game's studio does not verify it. */
export async function hasConflict(userId: string, gameSlug: string): Promise<boolean> {
    const game = await prisma.catalogGame.findUnique({ where: { slug: gameSlug }, select: { studioId: true } });
    if (!game?.studioId) return false;
    return (await prisma.studioMember.count({ where: { studioId: game.studioId, userId } })) > 0;
}
