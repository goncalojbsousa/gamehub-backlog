import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdminViewer } from '@/src/lib/expert/auth';
import { expertInviteSchema, expertToggleSchema } from '@/src/lib/expert/rules';
import { inviteExpert, toggleExpert } from '@/src/lib/expert/server';
import { body, respond } from '@/src/lib/expert/http';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/admin/expert/experts — admin invites, revokes or restores an expert. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const v = await requireAdminViewer();
    if (v instanceof NextResponse) return v;
    const input = await body(request, z.union([expertInviteSchema, expertToggleSchema]));
    if (input instanceof NextResponse) return input;
    if (input.action === 'invite') return respond(await inviteExpert(v, input));
    return respond(await toggleExpert(v, input.userId, input.action));
}
