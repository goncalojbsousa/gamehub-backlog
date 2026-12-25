import { NextResponse } from 'next/server';
import { validSignature } from '@/src/lib/mail/signature';
import { copyLostMail, type MailEvent } from '@/src/lib/mail/two-step';

const MAX_BYTES = 256 * 1024;

/**
 * POST /api/webhooks/resend: Resend's webhook (email.bounced, email.failed, email.suppressed).
 * A security report or a 9kholdings.com message that could not be delivered is copied to ADMIN_EMAIL. Nothing is read
 * before the signature is checked. 502 makes Resend send the event again later.
 */
export async function POST(request: Request) {
    const secret = process.env.RESEND_WEBHOOK_SECRET?.trim();
    if (!secret) return NextResponse.json({ error: 'off' }, { status: 503 });
    const body = await request.text().catch(() => '');
    if (Buffer.byteLength(body) > MAX_BYTES || !validSignature(body, request.headers, secret)) return NextResponse.json({ error: 'signature' }, { status: 401 });
    let event: MailEvent | null;
    try {
        event = JSON.parse(body) as MailEvent | null;
    } catch {
        return NextResponse.json({ error: 'input' }, { status: 400 });
    }
    const result = await copyLostMail(event ?? {});
    return NextResponse.json({ result }, { status: result === 'retry' ? 502 : 200 });
}
