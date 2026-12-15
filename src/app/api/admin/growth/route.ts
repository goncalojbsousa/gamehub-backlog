import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { auth } from '@/src/lib/auth/authConfig';
import { parseGrowthReport } from '@/src/lib/admin/growth';
import { gameLookup } from '@/src/lib/catalog/studio';

/** GET /api/admin/growth?weeks=8 — E5 growth report (admins only). */
export async function GET(request: Request) {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } });
    if (user?.role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    const weeks = Math.min(26, Math.max(1, Number(new URL(request.url).searchParams.get('weeks')) || 8));
    try {
        const rows = await prisma.$queryRaw<{ r: unknown }[]>`SELECT app_private.growth_report(now(), ${weeks}::int) AS r`;
        const report = parseGrowthReport(rows[0]?.r);
        const games = await gameLookup();
        for (const row of report.retentionByGame) row.title = games.getAny(row.key)?.title ?? row.key;
        return NextResponse.json(report, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('growth report failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
