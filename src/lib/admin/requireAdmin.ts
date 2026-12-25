import { NextResponse } from 'next/server';
import { auth } from '@/src/lib/auth/authConfig';
import { prisma } from '@/src/lib/prisma';
import { adminRefusal } from './refusal';

/** The signed-in admin, or the 401/403 response to return instead. */
export async function requireAdmin(): Promise<{ id: string; email: string } | NextResponse> {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true, email: true } });
    if (!user || adminRefusal(session.user.id, user.role)) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    return { id: session.user.id, email: user.email ?? '' };
}
