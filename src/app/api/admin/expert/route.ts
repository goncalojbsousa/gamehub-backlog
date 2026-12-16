import { NextResponse } from 'next/server';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { overview } from '@/src/lib/expert/server';

export const dynamic = 'force-dynamic';

/** GET /api/admin/expert — the workspace overview (doc 17 §5). */
export async function GET() {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    return NextResponse.json(await overview(v));
}
