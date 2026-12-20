import { NextResponse } from 'next/server';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { gateActionSchema } from '@/src/lib/expert/rules';
import { gateAction } from '@/src/lib/expert/server';
import { body, isUuid, notFound, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/admin/expert/gates/[id] — evidence, mark, approve, changes, paid. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const a = await body(request, gateActionSchema);
    if (a instanceof NextResponse) return a;
    return respond(await gateAction(v, id, a));
}
