import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction } from '@/src/utils/adminLogger';
import { STUDIO_INVITE_TTL_MS, inviteCreateSchema } from '@/src/lib/studio/rules';
import { hashStudioCode, newInviteCode } from '@/src/lib/studio/codes';
import { clientIp } from '@/src/lib/studio/server';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** GET /api/admin/studio/invites — the 50 newest invites (never the codes themselves). */
export async function GET() {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const rows = await prisma.studioInvite.findMany({
        orderBy: { createdAt: 'desc' },
        take: 50,
        select: { id: true, note: true, expiresAt: true, usedAt: true, createdAt: true, studio: { select: { name: true } } },
    });
    return NextResponse.json({
        invites: rows.map((r) => ({
            id: r.id,
            note: r.note,
            createdAt: r.createdAt.toISOString(),
            expiresAt: r.expiresAt.toISOString(),
            usedAt: r.usedAt?.toISOString() ?? null,
            studioName: r.studio?.name ?? null,
        })),
    });
}

/** POST /api/admin/studio/invites {note} — a new 8-character code, shown once. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const parsed = inviteCreateSchema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });

    const code = newInviteCode();
    const expiresAt = new Date(Date.now() + STUDIO_INVITE_TTL_MS);
    const row = await prisma.studioInvite.create({
        data: { codeHash: hashStudioCode(code), note: parsed.data.note, createdById: admin.id, expiresAt },
        select: { id: true },
    });
    await logAdminAction({
        action: 'STUDIO_INVITE_CREATE',
        adminId: admin.id,
        adminEmail: admin.email,
        targetId: row.id,
        targetType: 'STUDIO_INVITE',
        details: JSON.stringify({ note: parsed.data.note }),
        ipAddress: clientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
    });
    return NextResponse.json({ ok: true, id: row.id, code, expiresAt: expiresAt.toISOString() }, { status: 201, headers: { 'Cache-Control': 'no-store' } });
}
