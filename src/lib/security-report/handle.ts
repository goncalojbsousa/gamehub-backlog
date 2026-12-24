import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { allowMail } from '@/src/lib/mail/limit';
import { TRAP, parseReport } from './rules';
import { sendReport } from './send';

const MAX_BYTES = 64 * 1024;
const refuse = (status: number, error: string, fields?: string[]) => NextResponse.json({ error, ...(fields ? { fields } : {}) }, { status });

/**
 * Answers POST /api/security-report, the form on /security. No account needed. The report goes out by email and is
 * neither stored nor logged. Every refusal reaches the page, which then shows the email address,
 * so a real report is never dropped in silence, not even one whose hidden field a browser filled in.
 */
export async function handleReport(request: Request) {
    // JSON only: another site's form cannot send it from a visitor's browser.
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return refuse(415, 'type');
    const text = await request.text().catch(() => '');
    if (Buffer.byteLength(text) > MAX_BYTES) return refuse(413, 'input', ['description']);
    let body: unknown;
    try {
        body = JSON.parse(text);
    } catch {
        return refuse(400, 'input');
    }
    if (body && typeof body === 'object' && (body as Record<string, unknown>)[TRAP]) return refuse(422, 'send');
    const report = parseReport(body);
    if ('bad' in report) return refuse(400, 'input', report.bad);
    if (!allowMail('security-report', request)) return refuse(429, 'limit');

    const id = `G9K-${randomBytes(4).toString('hex').toUpperCase()}`;
    return (await sendReport(report, id)) ? NextResponse.json({ ok: true, id }, { status: 201 }) : refuse(502, 'send');
}
