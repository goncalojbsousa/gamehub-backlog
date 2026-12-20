import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { prisma } from '@/src/lib/prisma';
import { getUserId } from '@/src/lib/auth/getUserIdServerAction';
import { ERROR_KEYS } from '@/src/constants/errorCodes';
import { jsonError, readJson } from '@/src/lib/gamification/http';
import { parseFeedback } from '@/src/lib/feedback/rules';
import { refuseBanned } from '@/src/lib/auth/active-user';

/**
 * POST /api/feedback — store one Góp ý. No sign-in needed (P3).
 *
 * The sender is known only by a key that changes every day (SHA-256 of IP, Vietnam
 * date and AUTH_SECRET); the IP itself is never stored. The database allows 5 per
 * hour per key ("feedback.rate"), which is the only spam guard.
 *
 * No hidden "honeypot" field: browsers and password managers filled it for real players,
 * whose Góp ý were then thanked and silently dropped (18/12/2026).
 */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    const body = await readJson(request);
    if (body === null) return jsonError(400, 'Invalid JSON body', ERROR_KEYS.JSON_BODY);
    const input = parseFeedback(body);
    if (!input) return jsonError(400, 'Invalid feedback', ERROR_KEYS.VALIDATION);

    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
    const day = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
    const senderKey = createHash('sha256').update(`g9k-feedback:${day}:${ip}:${process.env.AUTH_SECRET ?? ''}`).digest('hex');
    const userId = (await getUserId()) ?? null;

    try {
        await prisma.feedback.create({ data: { ...input, userId, senderKey } });
        return NextResponse.json({ ok: true }, { status: 201 });
    } catch (error) {
        if (error instanceof Error && error.message.includes('feedback.rate')) {
            return jsonError(429, 'Too many feedbacks this hour', ERROR_KEYS.GENERIC);
        }
        console.error('feedback create failed', error);
        return jsonError(500, 'Internal Server Error', ERROR_KEYS.GENERIC);
    }
}
