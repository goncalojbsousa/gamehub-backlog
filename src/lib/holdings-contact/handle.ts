import { NextResponse } from 'next/server';
import { isLocaleCode } from '@/src/constants/locales';
import { allowMail } from '@/src/lib/mail/limit';
import { sendToTeam } from '@/src/lib/mail/two-step';
import { EMAIL } from '@/src/lib/security-report/rules';

/** The only pages that may call the route: a fixed list, compared whole. The site answers at both addresses. */
export const HOLDINGS_ORIGINS: readonly string[] = ['https://9kholdings.com', 'https://www.9kholdings.com'];
/** Hidden field only a bot fills (see TRAP in src/lib/security-report/rules.ts for the odd name). */
export const HOLDINGS_TRAP = 'g9k_leave_empty';
export const HOLDINGS_MAX = { name: 100, email: 254, message: 4000 } as const;
const MAX_BYTES = 32 * 1024;

/** Which of the page's two forms: investors, or PhDs offering to review science. */
const TOPICS: Record<string, string> = { investor: 'Nhà đầu tư', reviewer: 'Giám khảo khoa học' };

/** Names the caller's origin when it is on the list; any other caller gets no permission. */
export function corsHeaders(origin: string | null): Record<string, string> {
    if (!origin || !HOLDINGS_ORIGINS.includes(origin)) return { Vary: 'Origin' };
    return {
        'Access-Control-Allow-Origin': origin,
        'Access-Control-Allow-Methods': 'POST',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Max-Age': '86400',
        Vary: 'Origin',
    };
}

const line = (v: unknown) => (typeof v === 'string' ? v.replace(/\p{Cc}+/gu, ' ').trim() : '');
const paragraph = (v: unknown) => (typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim() : '');

/**
 * Answers POST /api/contact/holdings, the two forms of 9kholdings.com (sites/9kholdings/). The message
 * leaves by email and is neither stored nor logged. On any refusal the page shows the email address.
 */
export async function handleHoldings(request: Request): Promise<NextResponse> {
    const origin = request.headers.get('origin');
    const answer = (status: number, body: object) => NextResponse.json(body, { status, headers: corsHeaders(origin) });
    if (!origin || !HOLDINGS_ORIGINS.includes(origin)) return answer(403, { error: 'origin' });
    if (!request.headers.get('content-type')?.toLowerCase().startsWith('application/json')) return answer(415, { error: 'type' });
    const text = await request.text().catch(() => '');
    if (Buffer.byteLength(text) > MAX_BYTES) return answer(413, { error: 'input' });
    let body: Record<string, unknown>;
    try {
        const parsed: unknown = JSON.parse(text);
        body = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : {};
    } catch {
        return answer(400, { error: 'input' });
    }
    if (body[HOLDINGS_TRAP]) return answer(422, { error: 'send' });
    const topic = typeof body.topic === 'string' && Object.hasOwn(TOPICS, body.topic) ? TOPICS[body.topic] : null;
    const name = line(body.name);
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const message = paragraph(body.message);
    const good = topic && name && name.length <= HOLDINGS_MAX.name && EMAIL.test(email) && email.length <= HOLDINGS_MAX.email && message && message.length <= HOLDINGS_MAX.message;
    if (!good) return answer(400, { error: 'input' });
    if (!allowMail('holdings', request)) return answer(429, { error: 'limit' });

    const sent = await sendToTeam('holdings-contact', {
        // Nothing the sender typed goes in the subject: it shows on lock screens.
        subject: `[9K Holdings] ${topic} viết từ 9kholdings.com`,
        text: [`Tên: ${name}`, `Email: ${email}`, `Ngôn ngữ trang: ${isLocaleCode(body.lang) ? body.lang : '(không rõ)'}`, '', message, '', 'Nội dung trên do người gửi tự viết. Cẩn thận khi mở đường link trong đó.'].join('\n'),
        replyTo: email,
    });
    return sent ? answer(201, { ok: true }) : answer(502, { error: 'send' });
}
