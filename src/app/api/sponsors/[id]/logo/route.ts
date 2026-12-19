import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';

export const dynamic = 'force-dynamic';

/**
 * GET /api/sponsors/{id}/logo — a sponsor's uploaded logo, served from Game9K (no outside image,
 * no tracking). Approved sponsors: public and cached (the page's address carries ?v= of the last
 * change). Others: admins only, for the review list.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) return new NextResponse(null, { status: 404 });
    let row: { logoData: Uint8Array | null; logoType: string | null; status: string } | null = null;
    try {
        row = await prisma.eventSponsor.findUnique({ where: { id }, select: { logoData: true, logoType: true, status: true } });
    } catch {
        return new NextResponse(null, { status: 404 });
    }
    if (!row?.logoData || !row.logoType) return new NextResponse(null, { status: 404 });
    const approved = row.status === 'APPROVED';
    if (!approved) {
        const admin = await requireAdmin();
        if (admin instanceof NextResponse) return new NextResponse(null, { status: 404 });
    }
    return new NextResponse(Buffer.from(row.logoData), {
        headers: {
            'Content-Type': row.logoType,
            'Content-Security-Policy': "default-src 'none'; sandbox",
            'X-Content-Type-Options': 'nosniff',
            'Cache-Control': approved ? 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400' : 'private, no-store',
        },
    });
}
