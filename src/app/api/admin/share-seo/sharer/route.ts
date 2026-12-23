import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/src/lib/admin/requireAdmin';
import { sharerNickname } from '@/src/lib/admin/share-seo/server';

/**
 * GET /api/admin/share-seo/sharer?id= — a sharer's nickname (admins only), or null. A child, an account
 * without a birth year, a guest and an unknown id all get the same null.
 */
export async function GET(request: Request) {
    const admin = await requireAdmin();
    if (admin instanceof NextResponse) return admin;
    const id = z.string().uuid().safeParse(new URL(request.url).searchParams.get('id'));
    if (!id.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    try {
        return NextResponse.json({ nickname: await sharerNickname(id.data) }, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch (error) {
        console.error('sharer nickname failed', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
