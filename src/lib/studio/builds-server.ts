/**
 * G1 · Builds of an approved studio game: what the studio reads, and the swap
 * of the build players get. Server only; callers check who asks.
 */
import type { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import { parseMadeBy } from '@/src/lib/made-by/rules';
import { carryMadeBy } from '@/src/lib/made-by/server';
import { cleanRuleCodes } from './game-rules';
import { failedGates, parseQaGates } from './rules';
import { FIRST_BUILD_NOTE, canSendBuild, isOpenBuild, type BuildStatus, type BuildView, type GameBuildsView, type StudioRole } from './builds';

const BUILD_FIELDS = {
    id: true,
    number: true,
    version: true,
    changeNote: true,
    playUrl: true,
    imageUrl: true,
    orientation: true,
    usesSdk: true,
    madeBy: true,
    status: true,
    qaGates: true,
    ruleCodes: true,
    reviewerNote: true,
    studioOkAt: true,
    createdAt: true,
    liveAt: true,
    endedAt: true,
} as const;

type BuildRow = Prisma.GameBuildGetPayload<{ select: typeof BUILD_FIELDS }>;

/** Max builds listed on one game's page. */
export const MAX_BUILDS_SHOWN = 50;

export function buildView(b: BuildRow): BuildView {
    const status = b.status as BuildStatus;
    const verdict = status === 'CHANGES' || status === 'REJECTED';
    return {
        id: b.id,
        number: b.number,
        version: b.version,
        changeNote: b.changeNote === FIRST_BUILD_NOTE ? null : b.changeNote,
        playUrl: b.playUrl,
        imageUrl: b.imageUrl,
        orientation: b.orientation,
        status,
        createdAt: b.createdAt.toISOString(),
        liveAt: b.liveAt?.toISOString() ?? null,
        endedAt: b.endedAt?.toISOString() ?? null,
        studioOk: b.studioOkAt !== null,
        reviewerNote: verdict || status === 'ROLLED_BACK' ? b.reviewerNote : null,
        ruleCodes: verdict ? cleanRuleCodes(b.ruleCodes) : [],
        failedGates: verdict ? failedGates(parseQaGates(b.qaGates)) : [],
        madeBy: parseMadeBy(b.madeBy),
    };
}

export interface BuildGame {
    submissionId: string;
    studioId: string;
    title: string;
    status: string;
    studioActive: boolean;
    active: boolean;
}

/** The approved studio game behind a slug, or null. */
export async function buildGame(slug: string): Promise<BuildGame | null> {
    if (!isStudioSlug(slug)) return null;
    const game = await prisma.catalogGame.findUnique({
        where: { slug },
        select: { active: true, submission: { select: { id: true, studioId: true, title: true, status: true, studio: { select: { status: true } } } } },
    });
    const s = game?.submission;
    if (!game || !s) return null;
    return { submissionId: s.id, studioId: s.studioId, title: s.title, status: s.status, studioActive: s.studio.status === 'ACTIVE', active: game.active };
}

/** One game's builds for a member of its studio, newest first. */
export async function gameBuilds(slug: string, game: BuildGame, role: StudioRole | null): Promise<GameBuildsView> {
    const rows = await prisma.gameBuild.findMany({ where: { submissionId: game.submissionId }, orderBy: { number: 'desc' }, take: MAX_BUILDS_SHOWN, select: BUILD_FIELDS });
    const builds = rows.map(buildView);
    const openBuild = builds.some((b) => isOpenBuild(b.status));
    return {
        slug,
        title: game.title,
        live: game.active && game.status === 'APPROVED',
        submissionId: game.submissionId,
        canSend: canSendBuild({ role, studioActive: game.studioActive, gameStatus: game.status, openBuild }),
        closed: !game.studioActive ? 'suspended' : game.status !== 'APPROVED' ? 'withdrawn' : openBuild ? 'open' : null,
        builds,
    };
}

/**
 * Point the game at a build: the arcade entry (CatalogGame), the shelf data
 * (GameCuration) and the submission's own fields. Slug, numbers, scores and
 * comments are keyed by the slug, so they stay. Call inside the transaction
 * that moves the build to LIVE.
 */
export async function pointGameAt(
    tx: Prisma.TransactionClient,
    p: { submissionId: string; build: { playUrl: string; imageUrl: string | null; orientation: string; usesSdk: boolean; madeBy: unknown }; now: Date; adminId: string },
): Promise<void> {
    const { build, now } = p;
    const cover = build.imageUrl ? { image: build.imageUrl } : {};
    const game = await tx.catalogGame.findUnique({ where: { submissionId: p.submissionId }, select: { slug: true } });
    if (!game) throw new Error('game build: no arcade entry');
    await tx.catalogGame.update({ where: { slug: game.slug }, data: { url: build.playUrl, orientation: build.orientation, updatedAt: now, ...cover } });
    await tx.gameCuration.updateMany({ where: { gameSlug: game.slug }, data: { hasResultSdk: build.usesSdk, updatedAt: now, updatedById: p.adminId } });
    await carryMadeBy(tx, game.slug, build.madeBy);
    await tx.gameSubmission.update({
        where: { id: p.submissionId },
        data: { playUrl: build.playUrl, orientation: build.orientation, usesSdk: build.usesSdk, updatedAt: now, ...(build.imageUrl ? { imageUrl: build.imageUrl } : {}) },
    });
}
