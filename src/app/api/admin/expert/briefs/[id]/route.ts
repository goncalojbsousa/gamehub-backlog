import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { briefFieldsSchema, changeRequestSchema } from '@/src/lib/expert/rules';
import { decideChange, getBrief, linkBriefGame, lockG0, requestChange, saveDraft, submitG0 } from '@/src/lib/expert/server';
import { body, isUuid, notFound, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

type Ctx = { params: Promise<{ id: string }> };

/** GET /api/admin/expert/briefs/[id] — brief, requirements, changes, gates and evidence. */
export async function GET(_: Request, { params }: Ctx) {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    return respond(await getBrief(v, id));
}

/** PATCH — save a draft (its 0.x version moves up). */
export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const input = await body(request, briefFieldsSchema);
    if (input instanceof NextResponse) return input;
    return respond(await saveDraft(v, id, input));
}

const actionSchema = z.union([
    z.object({ action: z.enum(['submit', 'lock']) }).strict(),
    changeRequestSchema,
    z.object({ action: z.literal('decide'), changeId: z.uuid(), approve: z.boolean() }).strict(),
    z.object({ action: z.literal('link'), gameSlug: z.string().trim().min(1).max(64) }).strict(),
]);

/** POST — submit (F1 signs G0), lock (admin locks G0), change, decide, link. */
export async function POST(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const a = await body(request, actionSchema);
    if (a instanceof NextResponse) return a;
    switch (a.action) {
        case 'submit':
            return respond(await submitG0(v, id));
        case 'lock':
            return respond(await lockG0(v, id));
        case 'change':
            return respond(await requestChange(v, id, a.reason, a.patch));
        case 'decide':
            return respond(await decideChange(v, id, a.changeId, a.approve));
        case 'link':
            return respond(await linkBriefGame(v, id, a.gameSlug));
    }
}
