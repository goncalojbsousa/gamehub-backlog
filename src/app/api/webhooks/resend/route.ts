import { NextResponse } from 'next/server';
import { copyLostReport, type MailEvent } from '@/src/lib/security-report/send';
import { validSignature } from '@/src/lib/security-report/signature';

const MAX_BYTES = 256 * 1024;

/**
 * POST /api/webhooks/resend: Resend's webhook (email.bounced, email.failed, email.suppressed).
 * A report that could not be delivered is copied to SECURITY_REPORT_FALLBACK. Nothing is read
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
    const result = await copyLostReport(event ?? {});
    return NextResponse.json({ result }, { status: result === 'retry' ? 502 : 200 });
}
