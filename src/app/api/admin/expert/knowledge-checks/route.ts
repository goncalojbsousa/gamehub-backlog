import { NextResponse } from 'next/server';
import { requireExpert, requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { body, respond } from '@/src/lib/expert/http';
import { createKnowledgeCheck, listKnowledgeChecks } from '@/src/lib/expert/knowledge';
import { knowledgeCreateSchema } from '@/src/lib/expert/knowledge-rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** GET /api/admin/expert/knowledge-checks — the forms, newest first (experts and admins). */
export async function GET() {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    return respond(await listKnowledgeChecks(v));
}

/** POST — an expert opens a form for the running build of one game (doc 76). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpert();
    if (v instanceof NextResponse) return v;
    const input = await body(request, knowledgeCreateSchema);
    if (input instanceof NextResponse) return input;
    return respond(await createKnowledgeCheck(v, input));
}
