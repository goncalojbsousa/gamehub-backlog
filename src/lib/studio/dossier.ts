/**
 * G4 · Hồ sơ ra mắt, server side: one game's aggregate numbers, its quality
 * score, the experts' verification and soft-launch note, its launchpad
 * milestones and its studio-link totals. Read only. Access is checked by the
 * route (members of the game's studio, or an admin).
 *
 * SQL: app_private.studio_dossier_stats (migration 20270120130000_studio_dossier_via),
 * app_private.game_launch_stats (crash-free, plays over 3 minutes).
 */
import type { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { vnDay } from '@/src/lib/player/ids';
import { playHref } from '@/src/components/play/play-extras';
import { launchStats } from '@/src/lib/expert/launch-stats';
import { expertLabel } from '@/src/lib/expert/rules';
import { latestSoftLaunchDecision } from '@/src/lib/expert/soft-launch';
import { decisionRows } from './expert';
import { gameViaTotals } from './via';
import type { MilestoneStatus, RoundStatus } from '@/src/lib/launchpad/rules';
import { DOSSIER_K, DOSSIER_ROUND_STATES, dossierWindow, gate, milestoneEvidence, qualityView, type DossierFigure, type DossierView } from './dossier-rules';

interface StatsRow {
    players: bigint | null;
    sessions: bigint | null;
    loads: bigint | null;
    rounds: bigint | null;
    minutes_pp: Prisma.Decimal | number | null;
    d1_base: bigint | null;
    d1_pct: number | null;
    d7_base: bigint | null;
    d7_pct: number | null;
}

const n = (v: bigint | Prisma.Decimal | number | null | undefined) => (v == null ? null : Number(v));

export async function gameDossier(slug: string, now: Date = new Date()): Promise<DossierView | null> {
    const game = await prisma.catalogGame.findUnique({
        where: { slug },
        select: { slug: true, title: true, category: true, image: true, studioId: true, trialStartedAt: true, studio: { select: { name: true } } },
    });
    if (!game?.studioId) return null;

    const window = dossierWindow(vnDay(game.trialStartedAt), vnDay(now));
    const [stats, launch, curation, snap, verification, decision, rounds, via] = await Promise.all([
        window
            ? prisma.$queryRaw<StatsRow[]>`SELECT * FROM app_private.studio_dossier_stats(${slug}, ${window.from}::date, ${window.to}::date, ${DOSSIER_K}::int)`.then((r) => r[0] ?? null)
            : Promise.resolve(null),
        window ? launchStats([slug], window.from, window.to).then((m) => m.get(slug) ?? null) : Promise.resolve(null),
        prisma.gameCuration.findUnique({ where: { gameSlug: slug }, select: { shelf: true } }),
        prisma.gameQualitySnapshot.findFirst({ where: { gameSlug: slug }, orderBy: { computedOn: 'desc' }, select: { q: true, p: true, computedOn: true, sampleSessions: true } }),
        prisma.expertVerification.findFirst({
            where: { gameSlug: slug, status: 'VERIFIED' },
            orderBy: { verifiedAt: 'desc' },
            select: { buildVersion: true, verifiedAt: true, signatures: { select: { expertId: true, signedAt: true }, orderBy: { signedAt: 'asc' } } },
        }),
        latestSoftLaunchDecision(slug),
        prisma.versionRound.findMany({
            where: { gameSlug: slug, studioId: game.studioId, status: { in: [...DOSSIER_ROUND_STATES] }, openedAt: { not: null } },
            orderBy: { submittedAt: 'desc' },
            take: 5,
            select: { version: true, title: true, status: true, openedAt: true, closedAt: true, milestones: { orderBy: { position: 'asc' } } },
        }),
        window ? gameViaTotals(game.studioId, slug, window.from, window.to) : Promise.resolve(null),
    ]);

    const fields = verification?.signatures.length
        ? new Map(
              (await prisma.expert.findMany({ where: { userId: { in: verification.signatures.map((s) => s.expertId) } }, select: { userId: true, field: true } })).map((e) => [
                  e.userId,
                  e.field,
              ]),
          )
        : new Map<string, string>();

    const players = n(stats?.players);
    const fig = (key: DossierFigure['key'], value: number | null, base: number | null): DossierFigure => ({ key, ...gate(value, base) });
    const figures: DossierFigure[] = [
        fig('players', players, players),
        fig('sessions', n(stats?.sessions), players),
        fig('loads', n(stats?.loads), players),
        fig('rounds', n(stats?.rounds), players),
        fig('minutesPerPlayer', n(stats?.minutes_pp), players),
        fig('over3Pct', launch?.over3Pct ?? null, players == null ? null : launch?.plays ?? null),
        fig('d1Pct', n(stats?.d1_pct), n(stats?.d1_base)),
        fig('d7Pct', n(stats?.d7_pct), n(stats?.d7_base)),
        fig('crashFreePct', launch?.crashFreePct ?? null, launch?.sdkPlays ?? null),
    ];

    return {
        game: {
            slug,
            title: game.title,
            category: game.category,
            image: game.image,
            studioName: game.studio?.name ?? '',
            trialStartedAt: game.trialStartedAt.toISOString(),
            shelf: curation?.shelf ?? 'TRIAL',
            playPath: playHref(slug, game.title),
        },
        measuredAt: now.toISOString(),
        from: window?.from ?? null,
        to: window?.to ?? null,
        k: DOSSIER_K,
        figures,
        quality: qualityView(snap),
        verification: verification
            ? {
                  buildVersion: verification.buildVersion,
                  verifiedAt: (verification.verifiedAt ?? new Date(0)).toISOString(),
                  // The field of each signer ("TS. Thiết kế game"), never a name or an email.
                  signers: verification.signatures.map((s) => ({ label: expertLabel(fields.get(s.expertId) ?? 'chuyên môn'), signedAt: s.signedAt.toISOString() })),
              }
            : null,
        decision: decision ? { decision: decision.decision, reason: decision.reason, decidedAt: decision.decidedAt, rows: decisionRows(decision.metrics, decision.thresholds) } : null,
        rounds: rounds.map((r) => ({
            version: r.version,
            title: r.title,
            status: r.status as RoundStatus,
            openedAt: r.openedAt?.toISOString() ?? null,
            closedAt: r.closedAt?.toISOString() ?? null,
            milestones: r.milestones.map((m) => ({
                position: m.position,
                deliverable: m.deliverable,
                dueOn: m.dueOn.toISOString().slice(0, 10),
                status: m.status as MilestoneStatus,
                acceptedAt: m.acceptedAt?.toISOString() ?? null,
                evidenceUrl: milestoneEvidence(m.status, m.evidenceUrl),
            })),
        })),
        via,
    };
}
