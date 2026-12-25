import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireExpertOrAdmin } from '@/src/lib/expert/auth';
import { createBrief } from '@/src/lib/expert/server';
import { body, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/admin/expert/briefs — a new draft brief with its code and its five gates. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireExpertOrAdmin();
    if (v instanceof NextResponse) return v;
    const input = await body(request, z.object({ title: z.string().trim().min(2).max(80) }).strict());
    if (input instanceof NextResponse) return input;
    return respond(await createBrief(v, input.title));
}
