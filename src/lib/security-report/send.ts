/**
 * Security reports leave by email and are kept nowhere on Game9K: no table, no log line with their
 * content (docs/nghiep-vu/126-bounty-game9k.md). Server only.
 *
 * SECURITY_REPORT_TO        where reports go; the site's own address when unset.
 * SECURITY_REPORT_FALLBACK  SECRET second address, used when the first cannot be reached.
 *                           Unset: no second try. Never written in code, tests or docs.
 */
import { resendGet, resendSend, type ResendMail } from '@/src/lib/mail/resend';
import type { SecurityReport } from './rules';

export const DEFAULT_REPORT_TO = 'admin@game9k.com';
/** Marks our reports in Resend's webhook events. The copy to the second address has another value, so it is never copied again. */
export const REPORT_TAG = { kind: 'security-report' } as const;
const COPY_TAG = { kind: 'security-report-copy' } as const;

export const reportTo = (): string => process.env.SECURITY_REPORT_TO?.trim() || DEFAULT_REPORT_TO;
export function reportFallback(): string | null {
    const to = process.env.SECURITY_REPORT_FALLBACK?.trim();
    return to && to.toLowerCase() !== reportTo().toLowerCase() ? to : null;
}

export function reportText(r: SecurityReport, id: string): { subject: string; text: string } {
    return {
        // Nothing the sender typed goes in the subject: it shows on lock screens.
        subject: `[Game9K] Báo lỗi bảo mật ${id}`,
        text: [
            `Mã báo cáo: ${id}`,
            `Trang hoặc API: ${r.address || '(không ghi)'}`,
            `Email liên lạc: ${r.email || '(không để lại)'}`,
            `Tên ghi công: ${r.credit || '(không ghi)'}`,
            '',
            '== Mô tả lỗi ==',
            r.description,
            '',
            '== Các bước làm lại ==',
            r.steps || '(không ghi)',
            '',
            'Nội dung trên do người gửi tự viết. Cẩn thận khi mở đường link trong đó.',
        ].join('\n'),
    };
}

/** True when one of the two addresses accepted the report. */
export async function sendReport(r: SecurityReport, id: string): Promise<boolean> {
    const mail: Omit<ResendMail, 'to' | 'tags'> = { ...reportText(r, id), ...(r.email ? { replyTo: r.email } : {}) };
    if (await resendSend({ ...mail, to: reportTo(), tags: REPORT_TAG })) return true;
    const second = reportFallback();
    return second ? resendSend({ ...mail, to: second, tags: COPY_TAG }) : false;
}

/** The parts of Resend's webhook events used here. */
export interface MailEvent {
    type?: string;
    data?: { email_id?: string; to?: string[]; tags?: Record<string, string> };
}

/** The mail will not arrive. After one hard bounce Resend stops trying the address and says `suppressed` instead. */
const LOST = new Set(['email.bounced', 'email.failed', 'email.suppressed']);

/**
 * A report that came back late is copied to the second address. Its text is read back from Resend,
 * since Game9K kept none. `retry` asks Resend to deliver the event again.
 */
export async function copyLostReport(event: MailEvent): Promise<'ignored' | 'copied' | 'retry'> {
    const { email_id: id, to, tags } = event.data ?? {};
    if (!event.type || !LOST.has(event.type) || !id || !Array.isArray(to)) return 'ignored';
    if (!to.some((a) => typeof a === 'string' && a.toLowerCase().includes(reportTo().toLowerCase()))) return 'ignored';
    if (tags && tags.kind !== REPORT_TAG.kind) return 'ignored';
    const second = reportFallback();
    if (!second) return 'ignored';

    const stored = await resendGet(id);
    if (stored === 'failed') return 'retry';
    const known = stored !== 'forbidden';
    if (known && !tags && !stored.tags?.some((t) => t.name === 'kind' && t.value === REPORT_TAG.kind)) return 'ignored';
    // A key that may only send cannot read the mail back: say where to find it instead of losing it.
    const notice = `Thư tới hộp thư chính bị trả về. Mở Resend, mục Emails, tìm mã ${id} để đọc báo cáo.`;
    const sent = await resendSend({
        to: second,
        subject: known ? stored.subject : '[Game9K] Báo lỗi bảo mật bị trả về',
        text: known && stored.text ? `(Bản sao: thư tới hộp thư chính bị trả về.)\n\n${stored.text}` : notice,
        ...(known && stored.reply_to?.[0] ? { replyTo: stored.reply_to[0] } : {}),
        tags: COPY_TAG,
        idempotencyKey: `security-report-copy-${id}`,
    });
    return sent ? 'copied' : 'retry';
}
