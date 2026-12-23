/** Launchpad reads. Players see a plan only after the team opened it, and only while its game is in the arcade. */
import type { Prisma } from '@prisma/client';
import { prisma } from '@/src/lib/prisma';
import { cachedRead } from '@/src/lib/cachedRead';
import { hiddenSlugs } from '@/src/lib/shelves/hidden';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { CATALOG_TAG } from '@/src/lib/catalog/shared';
import type { Funding, MilestoneStatus, PrivateRoundView, RoundStatus, RoundView } from './rules';

export const LAUNCHPAD_TAG = 'launchpad';

const include = {
    game: { select: { title: true, image: true } },
    studio: { select: { name: true, contactEmail: true } },
    milestones: { orderBy: { position: 'asc' } },
} satisfies Prisma.VersionRoundInclude;
type Row = Prisma.VersionRoundGetPayload<{ include: typeof include }>;
interface Counts {
    followers: number;
    supporters: number;
    testers: number;
    intendedVnd: number;
}

async function countsOf(ids: string[]): Promise<Map<string, Counts>> {
    const rows = ids.length
        ? await prisma.roundSupport.groupBy({ by: ['roundId', 'amountVnd', 'wantsTest'], where: { roundId: { in: ids } }, _count: { _all: true } })
        : [];
    const out = new Map<string, Counts>(ids.map((id) => [id, { followers: 0, supporters: 0, testers: 0, intendedVnd: 0 }]));
    for (const r of rows) {
        const c = out.get(r.roundId)!;
        const n = r._count._all;
        c.followers += n;
        if (r.amountVnd > 0) c.supporters += n;
        if (r.wantsTest) c.testers += n;
        c.intendedVnd += n * r.amountVnd;
    }
    return out;
}

function publicView(r: Row, c: Counts): RoundView {
    return {
        id: r.id,
        gameSlug: r.gameSlug,
        gameTitle: r.game.title,
        gameImage: r.game.image,
        studioName: r.studio.name,
        version: r.version,
        title: r.title,
        goals: r.goals,
        budgetVnd: Number(r.budgetVnd),
        budgetUse: r.budgetUse,
        risks: r.risks,
        status: r.status as RoundStatus,
        funding: r.funding as Funding | null,
        closingNote: r.closingNote,
        openedAt: r.openedAt?.toISOString() ?? null,
        milestones: r.milestones.map((m) => {
            // Work the team has not accepted yet is not shown as done.
            const done = m.status === 'ACCEPTED';
            return {
                position: m.position,
                deliverable: m.deliverable,
                percent: m.percent,
                dueOn: m.dueOn.toISOString().slice(0, 10),
                status: m.status as MilestoneStatus,
                evidenceUrl: done ? m.evidenceUrl : null,
                report: done ? m.report : null,
                acceptedAt: m.acceptedAt?.toISOString() ?? null,
            };
        }),
        followers: c.followers,
        supporters: c.supporters,
        testers: c.testers,
    };
}

function privateView(r: Row, c: Counts): PrivateRoundView {
    const view = publicView(r, c);
    return {
        ...view,
        milestones: view.milestones.map((m, i) => ({ ...m, evidenceUrl: r.milestones[i].evidenceUrl, report: r.milestones[i].report, reviewNote: r.milestones[i].reviewNote })),
        studioId: r.studioId,
        studioEmail: r.studio.contactEmail,
        reviewNote: r.reviewNote,
        submittedAt: r.submittedAt.toISOString(),
        intendedVnd: c.intendedVnd,
    };
}

const PUBLIC: Prisma.VersionRoundWhereInput = { openedAt: { not: null }, game: { active: true }, studio: { status: 'ACTIVE' } };
/** Not in the arcade: taken off by the team or a copyright claim, or its link is down (none of these clears `active`). */
const onShelf = async (): Promise<Prisma.VersionRoundWhereInput> => ({ ...PUBLIC, gameSlug: { notIn: await hiddenSlugs() } });
const ORDER: Partial<Record<RoundStatus, number>> = { OPEN: 0, BUILDING: 1, DELIVERED: 2, CANCELLED: 3 };

/** Every plan players may see: open ones first. Cached for a minute; changes clear it at once. */
export const publicRounds = cachedRead(
    'launchpad',
    async (): Promise<RoundView[]> => {
        const rows = await prisma.versionRound.findMany({ where: await onShelf(), include, orderBy: { openedAt: 'desc' }, take: 60 });
        const counts = await countsOf(rows.map((r) => r.id));
        return rows.map((r) => publicView(r, counts.get(r.id)!)).sort((a, b) => (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9));
    },
    () => [],
    ['launchpad-v2'],
    { revalidate: 60, tags: [LAUNCHPAD_TAG, CATALOG_TAG, CURATION_TAG] }
);

const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export async function publicRound(id: string): Promise<RoundView | null> {
    if (!UUID.test(id)) return null;
    const row = await prisma.versionRound.findFirst({ where: { ...(await onShelf()), id }, include });
    return row ? publicView(row, (await countsOf([id])).get(id)!) : null;
}

/** Full view for the studio or the team; the caller checks who is asking. */
export async function privateRounds(where: Prisma.VersionRoundWhereInput, order: 'asc' | 'desc' = 'desc'): Promise<PrivateRoundView[]> {
    const rows = await prisma.versionRound.findMany({ where, include, orderBy: { submittedAt: order }, take: 100 });
    const counts = await countsOf(rows.map((r) => r.id));
    return rows.map((r) => privateView(r, counts.get(r.id)!));
}

export const isRoundId = (id: string) => UUID.test(id);
