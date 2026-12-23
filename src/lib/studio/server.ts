/** E1 · Studio portal: server-side access checks and the studio's own view. */
import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { canObject, objectionDaysLeft, type ClaimStatus } from '@/src/lib/copyright/rules';
import { readDeclaration, type Declaration } from './declaration';
import { isGame9kUrl } from './fields';
import { SITE_URL } from '@/src/lib/site';
import { studioExpert, type StudioExpertView } from './expert';
import { messageCounts } from './messages';
import { waitingEtas } from './qa-queue';
import type { JamAward } from '@/src/lib/jams/rules';
import { canMessage, canResubmit, canWithdraw, failedGates, isStudioAge, parseQaGates, workingDaysBetween, type StudioSubmissionView, type SubmissionStatus } from './rules';

export interface StudioUser {
    id: string;
}

/** The signed-in adult, or the 401/403 to return. 403 `age` means no birth year or under 18. */
export async function requireStudioUser(): Promise<StudioUser | NextResponse> {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { birthYear: true, isBanned: true } });
    if (!user || user.isBanned) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    if (!isStudioAge(user.birthYear)) return NextResponse.json({ error: 'age' }, { status: 403 });
    return { id: session.user.id };
}

/** The member's role in an ACTIVE studio, or null. */
export async function studioRole(userId: string, studioId: string): Promise<'OWNER' | 'MEMBER' | null> {
    const m = await prisma.studioMember.findUnique({
        where: { studioId_userId: { studioId, userId } },
        select: { role: true, studio: { select: { status: true } } },
    });
    if (!m || m.studio.status !== 'ACTIVE') return null;
    return m.role === 'OWNER' ? 'OWNER' : 'MEMBER';
}

/** The row that proves who declared what, and under which terms. */
export function signature(declaration: Declaration, by: { studioId: string; userId: string; title: string; playUrl: string }) {
    return {
        studioId: by.studioId,
        userId: by.userId,
        gameTitle: by.title,
        playUrl: by.playUrl,
        termsVersion: declaration.termsVersion,
        signerName: declaration.signerName,
        declaration,
    };
}

/** A copyright claim on one of the studio's games, without the claimant's private details. */
export interface StudioClaimView {
    id: string;
    gameTitle: string;
    claimantName: string;
    work: string;
    ownership: string;
    infringement: string;
    evidenceUrl: string | null;
    status: ClaimStatus;
    daysLeft: number;
    canObject: boolean;
    note: string | null;
}

export interface StudioView {
    id: string;
    name: string;
    contactEmail: string;
    status: string;
    role: 'OWNER' | 'MEMBER';
    submissions: StudioSubmissionView[];
    claims: StudioClaimView[];
    /** Who signed last time, to fill the next form. */
    signer: Partial<Declaration> | null;
    /** S7: locked briefs to quote on, soft-launch decisions, "changes needed" notes. */
    expert: StudioExpertView;
    /** Doc 70 §6 · Awards of game jams, added by GET /api/studio. */
    jamAwards?: Array<{ jam: string; award: JamAward; game: string }>;
}

export async function studiosOf(userId: string, now: Date = new Date()): Promise<StudioView[]> {
    const rows = await prisma.studioMember.findMany({
        where: { userId },
        orderBy: { joinedAt: 'asc' },
        select: {
            role: true,
            studio: {
                select: {
                    id: true,
                    name: true,
                    contactEmail: true,
                    status: true,
                    games: { select: { slug: true, title: true, active: true } },
                    declarations: { orderBy: { createdAt: 'desc' }, take: 1, select: { declaration: true } },
                    submissions: {
                        orderBy: { submittedAt: 'desc' },
                        take: 100,
                        select: { id: true, title: true, category: true, status: true, reviewerNote: true, submittedAt: true, rejectedCount: true, gameSlug: true, stage: true, qaGates: true, ruleCodes: true },
                    },
                },
            },
        },
    });
    const slugs = rows.flatMap((r) => r.studio.games.map((g) => g.slug));
    // A claim reaches the studio once the team has hidden the game: until then it may be incomplete.
    const claims = slugs.length
        ? await prisma.copyrightClaim.findMany({
              where: { gameSlug: { in: slugs }, status: { in: ['HIDDEN', 'RESTORED', 'REMOVED'] } },
              orderBy: { receivedAt: 'desc' },
              take: 50,
          })
        : [];
    const expert = await Promise.all(rows.map(({ studio }) => studioExpert(studio.id, studio.status === 'ACTIVE', studio.games.slice(0, 50))));
    const counts = await messageCounts(rows.flatMap((r) => r.studio.submissions.map((s) => s.id)));
    // G7: an expected result date from the real queue, instead of "waited n/5 days".
    const etas = await waitingEtas(rows.flatMap((r) => r.studio.submissions.filter((s) => s.status === 'SUBMITTED' || s.status === 'IN_QA')), now);
    return rows.map(({ role, studio }, i) => ({
        id: studio.id,
        expert: expert[i],
        name: studio.name,
        contactEmail: studio.contactEmail,
        status: studio.status,
        role: role === 'OWNER' ? 'OWNER' : 'MEMBER',
        // Legal name and country of the last signer: owners only (members fill in their own).
        signer: role === 'OWNER' && studio.declarations[0] ? signerOf(readDeclaration(studio.declarations[0].declaration)) : null,
        claims: claims
            .filter((c) => studio.games.some((g) => g.slug === c.gameSlug))
            .map((c) => {
                const clock = { ...c, status: c.status as ClaimStatus };
                return {
                    id: c.id,
                    gameTitle: c.gameTitle,
                    claimantName: c.claimantName,
                    work: c.work,
                    ownership: c.ownership,
                    infringement: c.infringement,
                    evidenceUrl: c.evidenceUrl,
                    status: clock.status,
                    daysLeft: objectionDaysLeft(clock, now),
                    canObject: canObject(clock),
                    note: c.note,
                };
            }),
        submissions: studio.submissions.map((s) => {
            const status = s.status as SubmissionStatus;
            const waiting = status === 'SUBMITTED' || status === 'IN_QA';
            return {
                id: s.id,
                title: s.title,
                category: s.category,
                status,
                // The note is only for the studio once the review asks for something.
                reviewerNote: status === 'CHANGES' || status === 'REJECTED' ? s.reviewerNote : null,
                submittedAt: s.submittedAt.toISOString(),
                waitingDays: waiting ? workingDaysBetween(s.submittedAt, now) : 0,
                eta: waiting ? etas.get(s.id) ?? null : null,
                canResubmit: studio.status === 'ACTIVE' && canResubmit(status, s.rejectedCount),
                canWithdraw: role === 'OWNER' && studio.status === 'ACTIVE' && canWithdraw(status),
                gameSlug: s.gameSlug,
                stage: (s.stage as StudioSubmissionView['stage']) ?? null,
                // Approved but hidden (a claim, a stop decision, a team removal): no "open game" link to an empty page.
                live: status === 'APPROVED' && studio.status === 'ACTIVE' && studio.games.some((g) => g.slug === s.gameSlug && g.active),
                failedGates: status === 'CHANGES' || status === 'REJECTED' ? failedGates(parseQaGates(s.qaGates)) : [],
                ruleCodes: status === 'CHANGES' || status === 'REJECTED' ? s.ruleCodes : [],
                messages: counts.get(s.id) ?? 0,
                canMessage: studio.status === 'ACTIVE' && canMessage(status),
            };
        }),
    }));
}

function signerOf({ signerKind, legalName, country, signerName }: Partial<Declaration>): Partial<Declaration> {
    return { signerKind, legalName, country, signerName };
}

/** What a studio has in the QA queue: new games and new builds count against one cap (doc 54). */
export async function waitingForQa(studioId: string): Promise<number> {
    const status = { in: ['SUBMITTED', 'IN_QA'] };
    const [games, builds] = await Promise.all([
        prisma.gameSubmission.count({ where: { studioId, status } }),
        prisma.gameBuild.count({ where: { submission: { studioId }, status } }),
    ]);
    return games + builds;
}

export function clientIp(request: Request): string | undefined {
    return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined;
}

/** The database refused a change that would leave a studio without an owner (migration 20261218100000). */
export function isLastOwnerError(e: unknown): boolean {
    return e instanceof Error && e.message.includes('would have no owner');
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: string) => UUID_RE.test(v);

/**
 * P0 · A game address on Game9K itself (the site, a subdomain, a preview, or
 * the host this request came to). Refused: such a frame would share our origin.
 */
export function isOwnDomainUrl(playUrl: string, request: Request): boolean {
    return isGame9kUrl(playUrl, ownHosts(request));
}

/** Game9K's hosts beyond the built-in list: the site's address and the host this request came to. */
export function ownHosts(request: Request): string[] {
    const hosts = [new URL(SITE_URL).hostname];
    const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
    if (host) hosts.push(host.split(':')[0]);
    return hosts;
}

/** The 400 of a form that failed its checks; an address on Game9K gets its own code. */
export function invalidInput(issues: { path: PropertyKey[]; message: string }[]): NextResponse {
    if (issues.some((i) => i.message === 'own_domain')) return NextResponse.json({ error: 'own_domain', fields: ['playUrl'] }, { status: 400 });
    return NextResponse.json({ error: 'Invalid input', fields: issues.map((i) => String(i.path[0])) }, { status: 400 });
}
