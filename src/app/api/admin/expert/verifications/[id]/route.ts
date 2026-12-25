import { after, NextResponse } from 'next/server';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { verificationActionSchema, verificationEditSchema } from '@/src/lib/expert/rules';
import { askChanges, editVerification, getVerification, markNewBuild, sendCode, signWithCode } from '@/src/lib/expert/server';
import { body, isUuid, notFound, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { dispatchStudioNotices } from '@/src/lib/studio/notify';

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    return respond(await getVerification(v, id));
}

/** PATCH — score the form (only while nobody has signed). */
export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const input = await body(request, verificationEditSchema);
    if (input instanceof NextResponse) return input;
    return respond(await editVerification(v, id, input));
}

/** POST — code (email a six-digit code), sign {code}, changes {note}, newBuild (admin). */
export async function POST(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const { id } = await params;
    if (!isUuid(id)) return notFound();
    const a = await body(request, verificationActionSchema);
    if (a instanceof NextResponse) return a;
    switch (a.action) {
        case 'code':
            return respond(await sendCode(v, id));
        // G2: a form that turns VERIFIED or CHANGES tells the game's studio (database trigger); push/email after the answer.
        case 'sign':
            after(() => dispatchStudioNotices());
            return respond(await signWithCode(v, id, a.code));
        case 'changes':
            after(() => dispatchStudioNotices());
            return respond(await askChanges(v, id, a.note));
        case 'newBuild':
            return respond(await markNewBuild(v, id));
    }
}
