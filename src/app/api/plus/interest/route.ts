import { NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/src/lib/auth/authConfig';
import { refuseBanned } from '@/src/lib/auth/active-user';
import { isItemId, isKnownAdult, priceVisible } from '@/src/lib/plus-items/rules';
import { readSwitches, setInterest } from '@/src/lib/plus-items/server';
import { prisma } from '@/src/lib/prisma';

const body = z.object({ id: z.string().max(40).refine(isItemId), on: z.boolean() });

/**
 * PUT: mark or unmark Quan tâm on one planned item. Only a known adult may, and only while the
 * price is shown to them (docs/nghiep-vu/161 mục 12). It records interest; it takes no money.
 */
export async function PUT(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;

    const session = await auth();
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!userId) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

    const parsed = body.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'bad_request' }, { status: 400 });

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { birthYear: true } });
    const switches = await readSwitches();
    const adult = isKnownAdult(user?.birthYear);
    if (!switches || !priceVisible(switches, adult, parsed.data.id)) {
        return NextResponse.json({ error: 'prices_hidden' }, { status: 403 });
    }

    await setInterest(userId, parsed.data.id, parsed.data.on);
    return NextResponse.json({ id: parsed.data.id, on: parsed.data.on });
}
