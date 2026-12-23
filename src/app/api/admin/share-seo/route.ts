import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { parseRange } from '@/src/lib/admin/share-seo/figures';
import { shareSeoReport } from '@/src/lib/admin/share-seo/server';

/** GET /api/admin/share-seo?days=7|30|90 — sharing and SEO of every article (admins only, docs/nghiep-vu/96). */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    try {
        const report = await shareSeoReport(parseRange(new URL(request.url).searchParams.get('days')));
        return NextResponse.json(report, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('share and SEO report failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
