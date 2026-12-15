/**
 * A2 · Q per game for the cards: the latest nightly snapshot, games with at
 * least 200 sessions only (fewer read "on trial"). Public and cached: these
 * are catalogue facts, nothing about a player.
 */

import { unstable_cache } from 'next/cache';
import { prisma } from '@/src/lib/prisma';

export const Q_MIN_SESSIONS = 200;

/** [q, e, d, s, t, p, m] per game slug. */
export type QualityRow = [number, number, number, number, number, number, number];

export const qualityMap = unstable_cache(
    async (): Promise<{ computedOn: string | null; games: Record<string, QualityRow> }> => {
        try {
            const latest = await prisma.gameQualitySnapshot.findFirst({ orderBy: { computedOn: 'desc' }, select: { computedOn: true } });
            if (!latest) return { computedOn: null, games: {} };
            const rows = await prisma.gameQualitySnapshot.findMany({
                where: { computedOn: latest.computedOn, sampleSessions: { gte: Q_MIN_SESSIONS } },
                select: { gameSlug: true, q: true, e: true, d: true, s: true, t: true, p: true, m: true },
            });
            const games: Record<string, QualityRow> = {};
            for (const r of rows) games[r.gameSlug] = [r.q, r.e, r.d, r.s, r.t, r.p, r.m];
            return { computedOn: latest.computedOn.toISOString().slice(0, 10), games };
        } catch (error) {
            console.error('[qualityMap] lookup failed', error);
            return { computedOn: null, games: {} };
        }
    },
    ['quality-map-v1'],
    { revalidate: 600 }
);
