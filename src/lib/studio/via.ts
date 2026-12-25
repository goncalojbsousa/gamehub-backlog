/**
 * G5 · Link riêng của studio, server side. SQL: migration
 * 20270120130000_studio_dossier_via (app_private.studio_via_*). Only totals per
 * (studio, game, Vietnam day) are kept; see via-rules.ts for what is counted.
 */
import { randomBytes, createHash } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { SITE_URL } from '@/src/lib/site';
import { playHref } from '@/src/components/play/play-extras';
import { VIA_DAYS, VIA_K, VIA_OPENS_PER_VISITOR, isViaCode, overK, viaLink, type ViaTarget } from './via-rules';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';

export function newViaCode(): string {
    const bytes = randomBytes(8);
    return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join('');
}

/** The studio's code, made on first use. */
export async function viaCodeFor(studioId: string): Promise<string> {
    const found = await prisma.studioViaCode.findUnique({ where: { studioId }, select: { code: true } });
    if (found) return found.code;
    for (let i = 0; i < 5; i++) {
        const code = newViaCode();
        const n = await prisma.$executeRaw`
            INSERT INTO "StudioViaCode" ("studioId", "code") VALUES (${studioId}::uuid, ${code})
            ON CONFLICT DO NOTHING`;
        const row = await prisma.studioViaCode.findUnique({ where: { studioId }, select: { code: true } });
        if (row) return row.code;
        if (n > 0) break;
    }
    throw new Error('via code: could not make one');
}

// Floods: a visitor (hashed IP, kept in memory only, for the day) counts at most
// VIA_OPENS_PER_VISITOR opens per game per day on this server instance.
const seen = new Map<string, number>();

export function floodKey(ip: string, segment: string, day: string, secret: string): string {
    return createHash('sha256').update(`g9k-via:${day}:${segment}:${ip}:${secret}`).digest('hex');
}

export function allowOpen(key: string, day: string): boolean {
    if (seen.size > 50_000) seen.clear();
    const k = `${day}:${key}`;
    const n = seen.get(k) ?? 0;
    if (n >= VIA_OPENS_PER_VISITOR) return false;
    seen.set(k, n + 1);
    return true;
}

export async function recordViaOpen(code: string, slugs: string[]): Promise<boolean> {
    if (!isViaCode(code) || !slugs.length) return false;
    const rows = await prisma.$queryRaw<{ ok: boolean }[]>`SELECT app_private.studio_via_open(${code}, ${slugs}::text[]) AS ok`;
    return Boolean(rows[0]?.ok);
}

/**
 * Inside the sync's transaction, right after app_private.ingest_events: add the
 * batch's new GAME_LOAD / PLAY_TIME rows of the linked game to the totals.
 */
export async function recordViaPlay(tx: Prisma.TransactionClient, playerId: string, via: ViaTarget, clientEventIds: string[]): Promise<void> {
    if (!clientEventIds.length) return;
    await tx.$queryRaw`SELECT app_private.studio_via_play(${playerId}::uuid, ${via.code}, ${via.slugs}::text[], ${clientEventIds}::uuid[])`;
}

export interface ViaGameRow {
    slug: string;
    title: string;
    link: string;
    opens: number | null;
    sessions: number | null;
    playMin: number | null;
    minPerSession: number | null;
}

export interface ViaView {
    available: boolean;
    from: string;
    to: string;
    k: number;
    studios: { id: string; name: string; code: string; games: ViaGameRow[] }[];
}

function shiftDay(day: string, days: number): string {
    const d = new Date(`${day}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}

interface StatRow {
    slug: string;
    opens: bigint | null;
    sessions: bigint | null;
    play_min: Prisma.Decimal | number | null;
    min_per_session: Prisma.Decimal | number | null;
}

const num = (v: bigint | Prisma.Decimal | number | null) => (v == null ? null : Number(v));

/** Links and totals of the member's ACTIVE studios, for /studio/insights. Last VIA_DAYS whole days. */
export async function studioVia(studioIds: string[], now: Date = new Date()): Promise<ViaView> {
    const to = shiftDay(vnDay(now), -1);
    const from = shiftDay(to, -(VIA_DAYS - 1));
    const studios = await prisma.studio.findMany({
        where: { id: { in: studioIds }, status: 'ACTIVE' },
        select: { id: true, name: true, games: { where: { active: true }, select: { slug: true, title: true }, orderBy: { createdAt: 'desc' } } },
        orderBy: { createdAt: 'asc' },
    });
    try {
        const out: ViaView['studios'] = [];
        for (const s of studios) {
            const code = await viaCodeFor(s.id);
            const rows = await prisma.$queryRaw<StatRow[]>`SELECT * FROM app_private.studio_via_stats(${s.id}::uuid, ${from}::date, ${to}::date, ${VIA_K}::int)`;
            const by = new Map(rows.map((r) => [r.slug, r]));
            out.push({
                id: s.id,
                name: s.name,
                code,
                games: s.games.map((g) => {
                    const r = by.get(g.slug);
                    return {
                        slug: g.slug,
                        title: g.title,
                        link: viaLink(SITE_URL, playHref(g.slug, g.title), code),
                        opens: overK(num(r?.opens ?? null)),
                        sessions: overK(num(r?.sessions ?? null)),
                        playMin: r && overK(num(r.sessions)) != null ? num(r.play_min) : null,
                        minPerSession: r && overK(num(r.sessions)) != null ? num(r.min_per_session) : null,
                    };
                }),
            });
        }
        return { available: true, from, to, k: VIA_K, studios: out };
    } catch (error) {
        // Migration not applied yet: the page says "no numbers yet", nothing breaks.
        console.error('studio via failed:', error);
        return { available: false, from, to, k: VIA_K, studios: [] };
    }
}

/** One game's link totals over [from, to], for the launch dossier. */
export async function gameViaTotals(studioId: string, slug: string, from: string, to: string): Promise<{ opens: number | null; sessions: number | null; playMin: number | null } | null> {
    try {
        const rows = await prisma.$queryRaw<StatRow[]>`SELECT * FROM app_private.studio_via_stats(${studioId}::uuid, ${from}::date, ${to}::date, ${VIA_K}::int)`;
        const r = rows.find((x) => x.slug === slug);
        const sessions = overK(num(r?.sessions ?? null));
        return { opens: overK(num(r?.opens ?? null)), sessions, playMin: sessions != null ? num(r!.play_min) : null };
    } catch {
        return null;
    }
}
