/** E1 · Studio portal: server-side access checks and the studio's own view. */
import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { canResubmit, failedGates, isStudioAge, parseQaGates, workingDaysBetween, type StudioSubmissionView, type SubmissionStatus } from './rules';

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

export interface StudioView {
    id: string;
    name: string;
    contactEmail: string;
    status: string;
    role: 'OWNER' | 'MEMBER';
    submissions: StudioSubmissionView[];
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
                    submissions: {
                        orderBy: { submittedAt: 'desc' },
                        take: 100,
                        select: { id: true, title: true, category: true, status: true, reviewerNote: true, submittedAt: true, rejectedCount: true, gameSlug: true, qaGates: true },
                    },
                },
            },
        },
    });
    return rows.map(({ role, studio }) => ({
        id: studio.id,
        name: studio.name,
        contactEmail: studio.contactEmail,
        status: studio.status,
        role: role === 'OWNER' ? 'OWNER' : 'MEMBER',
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
                canResubmit: studio.status === 'ACTIVE' && canResubmit(status, s.rejectedCount),
                gameSlug: s.gameSlug,
                failedGates: status === 'CHANGES' || status === 'REJECTED' ? failedGates(parseQaGates(s.qaGates)) : [],
            };
        }),
    }));
}

export function clientIp(request: Request): string | undefined {
    return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || undefined;
}
