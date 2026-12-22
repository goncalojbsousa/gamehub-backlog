import { NextResponse } from 'next/server';
import { requireExpert, requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { body, isUuid, notFound, respond } from '@/src/lib/expert/http';
import { editKnowledgeCheck, markKnowledgeNewBuild, sendKnowledgeCode, signKnowledgeCheck } from '@/src/lib/expert/knowledge';
import { knowledgeActionSchema, knowledgeEditSchema } from '@/src/lib/expert/knowledge-rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };

/** PATCH — counts, sources, note and verdict, while the form is a draft. */
export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpert();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const input = await body(request, knowledgeEditSchema);
    if (input instanceof NextResponse) return input;
    return respond(await editKnowledgeCheck(v, id, input));
}

/** POST — code (email a six-digit code), sign {code, attest}, newBuild (admin). */
export async function POST(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const a = await body(request, knowledgeActionSchema);
    if (a instanceof NextResponse) return a;
    switch (a.action) {
        case 'code':
            return respond(await sendKnowledgeCode(v, id));
        case 'sign':
            return respond(await signKnowledgeCheck(v, id, a.code));
        case 'newBuild':
            return respond(await markKnowledgeNewBuild(v, id));
    }
}
