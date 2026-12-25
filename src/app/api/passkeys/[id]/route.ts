import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';

/** DELETE /api/passkeys/[id]: remove one of the caller's own passkeys. No fresh sign-in asked, so a lost phone is cut off fast. */
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Sign in first', code: 'passkey.unauthorized' }, { status: 401 });
    const id = z.string().uuid().safeParse((await params).id);
    const { count } = id.success ? await prisma.passkey.deleteMany({ where: { id: id.data, userId } }) : { count: 0 };
    if (!count) return NextResponse.json({ error: 'No such passkey', code: 'passkey.not_found' }, { status: 404 });
    return NextResponse.json({ ok: true });
}
