import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { adminDevlogs } from '@/src/lib/studio/devlog';

export const dynamic = 'force-dynamic';

/** GET /api/admin/studio/devlogs?status=PENDING|PUBLISHED — G7: notes to review, or live ones to hide. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const status = new URL(request.url).searchParams.get('status') === 'PUBLISHED' ? 'PUBLISHED' : 'PENDING';
    return NextResponse.json({ rows: await adminDevlogs(status) });
}
