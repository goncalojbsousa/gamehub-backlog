import { NextResponse } from 'next/server';
import { readJson } from '@/src/lib/gamification/http';
import { isUuid, requireStudioUser, studioRole } from '@/src/lib/studio/server';
import { setStudioEmail } from '@/src/lib/studio/notify';
import { notifySettingSchema } from '@/src/lib/studio/notify-rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * PUT /api/studio/{id}/notify {emailOn: true, consent: true, locale} | {emailOn: false}
 * G2: only the owner turns the studio's email on (the consent sentence ticked,
 * recorded with time, person and version) or off. Off by default.
 */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const user = await requireStudioUser();
    if (user instanceof NextResponse) return user;
    const { id } = await params;
    const role = isUuid(id) ? await studioRole(user.id, id) : null;
    if (!role) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    if (role !== 'OWNER') return NextResponse.json({ error: 'owner' }, { status: 403 });
    const parsed = notifySettingSchema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    await setStudioEmail(id, user.id, parsed.data.emailOn, parsed.data.emailOn ? (parsed.data.locale ?? 'vi') : 'vi');
    return NextResponse.json({ ok: true });
}
