import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { logAdminAction, getClientIP, getUserAgent } from '@/src/utils/adminLogger';
import { deleteSponsor, reviewSponsor, updateSponsor } from '@/src/lib/sponsors/admin';
import { reviewSchema } from '@/src/lib/sponsors/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

export const dynamic = 'force-dynamic';

type Ctx = { params: Promise<{ id: string }> };
const idOf = async (params: Ctx['params']) => {
    const { id } = await params;
    return z.uuid().safeParse(id).success ? id : null;
};

/** PATCH /api/admin/sponsors/{id} {status, checkedExclusions, reviewNote} — review (ADMIN only). */
export async function PATCH(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = await idOf(params);
    const parsed = reviewSchema.safeParse(await request.json().catch(() => null));
    if (!id || !parsed.success) return NextResponse.json({ error: 'Dữ liệu chưa đúng.' }, { status: 400 });
    const { status, checkedExclusions, reviewNote } = parsed.data;
    try {
        const result = await reviewSponsor(id, admin.id, status, checkedExclusions, reviewNote);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
        await logAdminAction({
            action: `SPONSOR_${status}`,
            adminId: admin.id,
            adminEmail: admin.email || 'unknown',
            targetId: id,
            targetType: 'EVENT_SPONSOR',
            details: `Event sponsor set to ${status}`,
            ipAddress: getClientIP(request),
            userAgent: getUserAgent(request),
        });
        return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        console.error('sponsor review failed:', error);
        return NextResponse.json({ error: 'Chưa lưu được.' }, { status: 503 });
    }
}

/** PUT /api/admin/sponsors/{id} (multipart) — edit; back to PENDING when players would see a change (ADMIN only). */
export async function PUT(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = await idOf(params);
    const form = await request.formData().catch(() => null);
    if (!id || !form) return NextResponse.json({ error: 'Dữ liệu chưa đúng.' }, { status: 400 });
    try {
        const result = await updateSponsor(id, form);
        if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
        await logAdminAction({
            action: 'SPONSOR_EDITED',
            adminId: admin.id,
            adminEmail: admin.email || 'unknown',
            targetId: id,
            targetType: 'EVENT_SPONSOR',
            details: 'Event sponsor edited',
            ipAddress: getClientIP(request),
            userAgent: getUserAgent(request),
        });
        return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        console.error('sponsor edit failed:', error);
        return NextResponse.json({ error: 'Chưa lưu được.' }, { status: 503 });
    }
}

/** DELETE /api/admin/sponsors/{id} (ADMIN only). */
export async function DELETE(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = await idOf(params);
    if (!id) return NextResponse.json({ error: 'Dữ liệu chưa đúng.' }, { status: 400 });
    try {
        if (!(await deleteSponsor(id))) return NextResponse.json({ error: 'Không thấy nhà tài trợ.' }, { status: 404 });
        await logAdminAction({
            action: 'SPONSOR_DELETED',
            adminId: admin.id,
            adminEmail: admin.email || 'unknown',
            targetId: id,
            targetType: 'EVENT_SPONSOR',
            details: 'Event sponsor deleted',
            ipAddress: getClientIP(request),
            userAgent: getUserAgent(request),
        });
        return NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store' } });
    } catch (error) {
        console.error('sponsor delete failed:', error);
        return NextResponse.json({ error: 'Chưa xoá được.' }, { status: 503 });
    }
}
