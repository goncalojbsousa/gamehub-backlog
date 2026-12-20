import { NextResponse } from 'next/server';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { verificationCreateSchema } from '@/src/lib/expert/rules';
import { createVerification } from '@/src/lib/expert/server';
import { body, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/admin/expert/verifications — an expert opens a form for one build of one game. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const input = await body(request, verificationCreateSchema);
    if (input instanceof NextResponse) return input;
    return respond(await createVerification(v, input));
}
