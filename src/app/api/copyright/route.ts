import { NextResponse } from 'next/server';
import { prisma } from '@/src/lib/prisma';
import { findAnyGame } from '@/src/lib/catalog/studio';
import { MAX_CLAIMS_PER_DAY, claimSchema, slugFromInput } from '@/src/lib/copyright/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/** POST /api/copyright — a rights holder's claim on a game. No account needed (Decree 17/2023, Art. 111). */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const parsed = claimSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'input', fields: parsed.error.issues.map((i) => String(i.path[0])) }, { status: 400 });
    const { game: input, website, truthful: _truthful, claimantId, evidenceUrl, ...claim } = parsed.data;
    // A bot filled the hidden field: say yes, keep nothing.
    if (website) return NextResponse.json({ ok: true, id: crypto.randomUUID() }, { status: 201 });

    const slug = slugFromInput(input);
    const game = slug ? await findAnyGame(slug) : undefined;
    if (!game) return NextResponse.json({ error: 'game', fields: ['game'] }, { status: 400 });

    const today = await prisma.copyrightClaim.count({ where: { email: claim.email, receivedAt: { gt: new Date(Date.now() - 86_400_000) } } });
    if (today >= MAX_CLAIMS_PER_DAY) return NextResponse.json({ error: 'limit' }, { status: 429 });

    const row = await prisma.copyrightClaim.create({
        data: { ...claim, claimantId: claimantId || null, evidenceUrl: evidenceUrl || null, gameSlug: game.id, gameTitle: game.title.slice(0, 200) },
        select: { id: true, receivedAt: true },
    });
    return NextResponse.json({ ok: true, id: row.id, receivedAt: row.receivedAt.toISOString() }, { status: 201 });
}
