import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import '@/src/lib/zod-jitless';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { logAdminAction } from '@/src/utils/adminLogger';
import { JUDGE_ROLES } from '@/src/lib/jams/rules';
import { adminJudges, removeJudge, saveJudge } from '@/src/lib/jams/judging';

type Ctx = { params: Promise<{ slug: string }> };
const input = z.object({ email: z.email().max(255), role: z.enum(JUDGE_ROLES), bio: z.string().trim().max(300).refine((v) => !/[<>]/.test(v)) }).strict();

/** GET /api/admin/jams/{slug}/judges — doc 70 §7a: who sits on the panel. */
export async function GET(_request: Request, { params }: Ctx) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    return NextResponse.json({ judges: await adminJudges((await params).slug) }, { headers: { 'Cache-Control': 'private, no-store' } });
}

/** POST {email, role, bio} — adds a judge (they need a Game9K account) or changes their role and introduction. */
export async function POST(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const parsed = input.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    const result = await saveJudge(slug, parsed.data, admin.id);
    if (result !== 'ok') return NextResponse.json({ error: result }, { status: 404 });
    await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_JUDGE_SAVE', targetType: 'GameJam', targetId: slug, details: JSON.stringify({ role: parsed.data.role }) });
    revalidatePath('/[lang]/jams/[slug]', 'page');
    return NextResponse.json({ ok: true });
}

/** DELETE ?user=<id> — takes a judge off the panel. Marks already given stay. */
export async function DELETE(request: Request, { params }: Ctx) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const { slug } = await params;
    const user = z.uuid().safeParse(new URL(request.url).searchParams.get('user'));
    if (!user.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    if (!(await removeJudge(slug, user.data))) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    await logAdminAction({ adminId: admin.id, adminEmail: admin.email, action: 'JAM_JUDGE_REMOVE', targetType: 'GameJam', targetId: slug, details: JSON.stringify({ userId: user.data }) });
    revalidatePath('/[lang]/jams/[slug]', 'page');
    return NextResponse.json({ ok: true });
}
