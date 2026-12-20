import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { canChangeBirthYear, isMinor, validBirthYear } from '@/src/lib/player/age';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/player/birth-year { birthYear } — D3, signed-in accounts only.
 *
 * First answer is always taken. After that: once per 30 days, and a minor
 * asking to become an adult is stored as a request for an admin (202).
 * Setting a minor year makes the profile and reviews private.
 */
const bodySchema = z.object({ birthYear: z.number().int() });

export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Sign in first', code: 'age.unauthorized' }, { status: 401 });
    const parsed = bodySchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success || !validBirthYear(parsed.data.birthYear)) {
        return NextResponse.json({ error: 'Pick a year from the list', code: 'age.invalid' }, { status: 400 });
    }
    const next = parsed.data.birthYear;
    const user = await prisma.user.findUnique({ where: { id: userId }, select: { birthYear: true, birthYearSetAt: true } });
    if (!user) return NextResponse.json({ error: 'Unknown user', code: 'age.unauthorized' }, { status: 401 });

    const verdict = canChangeBirthYear(user, next);
    if (!verdict.ok && verdict.code === 'age.needs_admin') {
        await prisma.user.update({ where: { id: userId }, data: { birthYearRequested: next, birthYearRequestedAt: new Date() } });
        return NextResponse.json(
            { error: 'An admin will review this change', code: verdict.code, pending: next, birthYear: user.birthYear },
            { status: 202 }
        );
    }
    if (!verdict.ok) {
        return NextResponse.json({ error: 'Too soon to change again', code: verdict.code, retryAt: verdict.retryAt }, { status: 409 });
    }
    if (user.birthYear === next) return NextResponse.json({ birthYear: next, minor: isMinor(next) });

    const minor = isMinor(next);
    await prisma.user.update({
        where: { id: userId },
        data: {
            birthYear: next,
            birthYearSetAt: new Date(),
            birthYearRequested: null,
            birthYearRequestedAt: null,
            ...(minor ? { isProfilePublic: false, areReviewsPublic: false } : {}),
        },
    });
    return NextResponse.json({ birthYear: next, minor });
}
