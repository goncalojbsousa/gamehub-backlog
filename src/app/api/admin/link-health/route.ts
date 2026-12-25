import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { CURATION_TAG } from '@/src/lib/shelves/tags';
import { gameLookup } from '@/src/lib/catalog/studio';
import { linkHealthReport, restoreLink } from '@/src/lib/link-health/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

const NO_STORE = { 'Cache-Control': 'private, no-store' };

/** GET /api/admin/link-health — doc 33: games off the shelves for a dead link, suspects, the last nightly runs. */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    try {
        const [report, games] = await Promise.all([linkHealthReport(), gameLookup()]);
        if (!report) return NextResponse.json({ migrated: false, demoted: [], suspects: 0, runs: [], tracked: 0 }, { headers: NO_STORE });
        return NextResponse.json(
            { migrated: true, ...report, demoted: report.demoted.map((d) => ({ ...d, title: games.getAny(d.slug)?.title ?? d.slug })) },
            { headers: NO_STORE }
        );
    } catch (error) {
        console.error('link health report failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

/** POST /api/admin/link-health { slug } — put a game back on its shelves by hand; it needs two more dead checks to go again. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const body = (await request.json().catch(() => null)) as { slug?: unknown } | null;
    const slug = typeof body?.slug === 'string' ? body.slug : '';
    if (!/^[A-Za-z0-9_-]{1,64}$/.test(slug)) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        if (!(await restoreLink(slug, admin.id))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
        await logAdminAction({
            action: 'LINK_RESTORE',
            adminId: admin.id,
            adminEmail: admin.email,
            targetType: 'GAME',
            details: JSON.stringify({ slug }),
            ipAddress: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? undefined,
            userAgent: request.headers.get('user-agent') ?? undefined,
        });
        revalidateTag(CURATION_TAG);
        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('link restore failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
