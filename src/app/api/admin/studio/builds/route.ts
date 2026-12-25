import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { BUILD_STATUSES, FIRST_BUILD_NOTE, OPEN_BUILD, type BuildStatus } from '@/src/lib/studio/builds';
import { parseMadeBy } from '@/src/lib/made-by/rules';
import { parseQaGates, workingDaysBetween } from '@/src/lib/studio/rules';

/**
 * GET /api/admin/studio/builds?status=open|LIVE|… — G1: new builds of live games.
 * "open" (default) is the queue: sent, in QA, in trial; oldest first.
 */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const param = new URL(request.url).searchParams.get('status') ?? 'open';
    const statuses: readonly string[] = (BUILD_STATUSES as readonly string[]).includes(param) ? [param] : OPEN_BUILD;
    const open = statuses.every((s) => (OPEN_BUILD as readonly string[]).includes(s));

    const [rows, counts] = await Promise.all([
        prisma.gameBuild.findMany({
            where: { status: { in: [...statuses] } },
            orderBy: { createdAt: open ? 'asc' : 'desc' },
            take: 100,
            include: {
                submission: {
                    select: {
                        title: true,
                        gameSlug: true,
                        studio: { select: { name: true, status: true } },
                        builds: { where: { status: 'LIVE' }, select: { number: true, version: true, playUrl: true } },
                    },
                },
            },
        }),
        prisma.gameBuild.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    const now = new Date();
    return NextResponse.json({
        counts: Object.fromEntries(counts.map((c) => [c.status, c._count._all])),
        rows: rows.map((b) => {
            const live = b.submission.builds[0] ?? null;
            const status = b.status as BuildStatus;
            return {
                id: b.id,
                number: b.number,
                version: b.version,
                changeNote: b.changeNote === FIRST_BUILD_NOTE ? null : b.changeNote,
                playUrl: b.playUrl,
                imageUrl: b.imageUrl,
                orientation: b.orientation,
                usesSdk: b.usesSdk,
                madeBy: parseMadeBy(b.madeBy),
                status,
                qaGates: parseQaGates(b.qaGates),
                ruleCodes: b.ruleCodes,
                reviewerNote: b.reviewerNote,
                studioOk: b.studioOkAt !== null,
                createdAt: b.createdAt.toISOString(),
                liveAt: b.liveAt?.toISOString() ?? null,
                waitingDays: status === 'SUBMITTED' || status === 'IN_QA' ? workingDaysBetween(b.createdAt, now) : 0,
                gameTitle: b.submission.title,
                gameSlug: b.submission.gameSlug,
                studioName: b.submission.studio.name,
                studioActive: b.submission.studio.status === 'ACTIVE',
                submissionId: b.submissionId,
                /** The build players get now, to compare with. */
                live: live && live.number !== b.number ? live : null,
            };
        }),
    });
}
