/**
 * S7 · Planet reports for admins (docs/nghiep-vu/20-noi-con-lai-v5.md §2):
 * reports from the 9K map (S2, "PlanetReport") grouped by planet, and the
 * admin's one action: take a planet off the map. Never who reported, never
 * the group's members. Server only; `groupReports` is pure.
 */
import '@/src/lib/zod-jitless';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';

export const REPORT_REASONS = ['NAME', 'SCAM', 'ADULT', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
/** Reports read at most; planets listed at most. */
export const MAX_REPORTS = 5000;
export const MAX_PLANETS = 100;
/** Who the group's log says turned the planet off. */
export const MAP_OFF_BY = 'Game9K';

export interface PlanetReportRow {
    groupId: string;
    reason: string;
    createdAt: Date;
}

export interface PlanetGroupRow {
    id: string;
    name: string;
    kind: string;
    planetLevel: number;
    onMap: boolean;
    posX: number | null;
    posY: number | null;
    posZ: number | null;
}

export interface PlanetReportView {
    groupId: string;
    name: string;
    level: number;
    pos: [number, number, number] | null;
    onMap: boolean;
    total: number;
    byReason: Record<ReportReason, number>;
    first: string;
    last: string;
}

const emptyReasons = (): Record<ReportReason, number> => ({ NAME: 0, SCAM: 0, ADULT: 0, OTHER: 0 });
const isReason = (r: string): r is ReportReason => (REPORT_REASONS as readonly string[]).includes(r);

/** One entry per reported planet that still exists, newest report first. */
export function groupReports(reports: PlanetReportRow[], groups: PlanetGroupRow[], limit = MAX_PLANETS): PlanetReportView[] {
    const byId = new Map(groups.map((g) => [g.id, g]));
    const out = new Map<string, PlanetReportView & { lastMs: number; firstMs: number }>();
    for (const r of reports) {
        const g = byId.get(r.groupId);
        if (!g) continue;
        const ms = r.createdAt.getTime();
        let v = out.get(r.groupId);
        if (!v) {
            const pos: [number, number, number] | null = g.posX != null && g.posY != null && g.posZ != null ? [g.posX, g.posY, g.posZ] : null;
            v = { groupId: g.id, name: g.name, level: g.planetLevel, pos, onMap: g.onMap, total: 0, byReason: emptyReasons(), first: '', last: '', firstMs: ms, lastMs: ms };
            out.set(r.groupId, v);
        }
        v.total += 1;
        v.byReason[isReason(r.reason) ? r.reason : 'OTHER'] += 1;
        v.firstMs = Math.min(v.firstMs, ms);
        v.lastMs = Math.max(v.lastMs, ms);
    }
    return [...out.values()]
        .sort((a, b) => b.lastMs - a.lastMs || b.total - a.total)
        .slice(0, limit)
        .map(({ firstMs, lastMs, ...v }) => ({ ...v, first: new Date(firstMs).toISOString(), last: new Date(lastMs).toISOString() }));
}

/** null when the table cannot be read (e.g. the S2 migration is not applied yet). */
export async function planetReports(): Promise<PlanetReportView[] | null> {
    try {
        const reports = await prisma.planetReport.findMany({ orderBy: { createdAt: 'desc' }, take: MAX_REPORTS, select: { groupId: true, reason: true, createdAt: true } });
        const ids = [...new Set(reports.map((r) => r.groupId))];
        const groups = ids.length
            ? await prisma.friendGroup.findMany({
                  where: { id: { in: ids } },
                  select: { id: true, name: true, kind: true, planetLevel: true, onMap: true, posX: true, posY: true, posZ: true },
              })
            : [];
        return groupReports(reports, groups);
    } catch (error) {
        console.error('planet reports failed:', error);
        return null;
    }
}

export const mapOffSchema = z.object({ groupId: z.uuid(), action: z.literal('map_off') }).strict();

export type MapOffResult = { ok: true; changed: boolean } | { ok: false; error: 'not_found' };

/**
 * Take a planet off the 9K map. Under a lock on the group row: only a planet
 * that is on the map flips, and only then is "MAP_OFF" logged (a second press
 * logs nothing).
 */
export async function mapOff(groupId: string): Promise<MapOffResult> {
    return prisma.$transaction(async (tx) => {
        const rows = await tx.$queryRaw<{ onMap: boolean }[]>`SELECT "onMap" FROM "FriendGroup" WHERE "id" = ${groupId}::uuid FOR UPDATE`;
        if (!rows[0]) return { ok: false, error: 'not_found' } as const;
        if (!rows[0].onMap) return { ok: true, changed: false } as const;
        await tx.friendGroup.update({ where: { id: groupId }, data: { onMap: false } });
        await tx.groupPlanetLog.create({ data: { groupId, playerId: null, nickname: MAP_OFF_BY, action: 'MAP_OFF', detail: 'admin: báo cáo' } });
        return { ok: true, changed: true } as const;
    });
}
