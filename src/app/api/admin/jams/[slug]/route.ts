import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { adminJam } from '@/src/lib/jams/server';

/** GET /api/admin/jams/{slug} — doc 70: every entry with its QA state, the admin's own marks, numbers and scores. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const data = await adminJam(slug, admin.id).catch((error) => {
        console.error('admin jam failed:', error);
        return null;
    });
    if (!data) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } });
}
