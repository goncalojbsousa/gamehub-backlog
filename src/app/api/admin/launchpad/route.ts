import { NextResponse } from 'next/server';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { privateRounds } from '@/src/lib/launchpad/server';
import { ACTIVE_STATUSES } from '@/src/lib/launchpad/rules';

/** GET /api/admin/launchpad?closed=1 — version plans: those waiting longest first, or the finished ones. */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const closed = new URL(request.url).searchParams.get('closed') === '1';
    const rows = await privateRounds({ status: closed ? { notIn: [...ACTIVE_STATUSES] } : { in: [...ACTIVE_STATUSES] } }, closed ? 'desc' : 'asc');
    return NextResponse.json({ rows }, { headers: { 'Cache-Control': 'no-store' } });
}
