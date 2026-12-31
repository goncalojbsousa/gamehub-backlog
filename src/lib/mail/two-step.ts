/**
 * Mail to the Game9K team in two steps: the site's own address first, ADMIN_EMAIL when that one
 * refuses the mail or returns it later. Used by the security reports (src/lib/security-report/),
 * the forms of 9kholdings.com (src/lib/holdings-contact/) and the guide-video queue
 * (src/lib/guide-videos/). Server only; nothing is stored or logged.
 *
 * ADMIN_EMAIL  SECRET second address. Unset: no second step. Never written in code, tests or docs.
 */
import { resendGet, resendSend } from './resend';

export const SITE_MAILBOX = 'admin@game9k.com';

/** What a mail is, as Resend's webhook events tell it back. A copy to the second address carries COPY, so it is never copied again. */
const KINDS = ['security-report', 'holdings-contact', 'guide-video'] as const;
export type MailKind = (typeof KINDS)[number];
const COPY = 'team-mail-copy';

/** Where each kind goes first. */
function firstAddress(kind: MailKind): string {
    return (kind === 'security-report' && process.env.SECURITY_REPORT_TO?.trim()) || SITE_MAILBOX;
}

function secondAddress(kind: MailKind): string | null {
    const to = process.env.ADMIN_EMAIL?.trim();
    return to && to.toLowerCase() !== firstAddress(kind).toLowerCase() ? to : null;
}

/** True when one of the two addresses accepted the mail. */
export async function sendToTeam(kind: MailKind, mail: { subject: string; text: string; replyTo?: string }): Promise<boolean> {
    if (await resendSend({ ...mail, to: firstAddress(kind), tags: { kind } })) return true;
    const second = secondAddress(kind);
    return second ? resendSend({ ...mail, to: second, tags: { kind: COPY } }) : false;
}

/** The parts of Resend's webhook events used here. */
export interface MailEvent {
    type?: string;
    data?: { email_id?: string; to?: string[]; tags?: Record<string, string> };
}

/** The mail will not arrive. After one hard bounce Resend stops trying the address and says `suppressed` instead. */
const LOST = new Set(['email.bounced', 'email.failed', 'email.suppressed']);

/**
 * A mail that came back late is copied to the second address. Its text is read back from Resend,
 * since Game9K kept none. `retry` asks Resend to deliver the event again.
 */
export async function copyLostMail(event: MailEvent): Promise<'ignored' | 'copied' | 'retry'> {
    const { email_id: id, to, tags } = event.data ?? {};
    if (!event.type || !LOST.has(event.type) || !id || !Array.isArray(to)) return 'ignored';
    const kindOf = (value: string | undefined) => KINDS.find((k) => k === value);
    let kind = kindOf(tags?.kind);
    if (tags && !kind) return 'ignored';
    if (!process.env.ADMIN_EMAIL?.trim()) return 'ignored';

    const stored = await resendGet(id);
    if (stored === 'failed') return 'retry';
    const known = stored !== 'forbidden';
    if (known) kind ??= kindOf(stored.tags?.find((t) => t.name === 'kind')?.value);
    if (!kind) return 'ignored';
    const first = firstAddress(kind).toLowerCase();
    if (!to.some((a) => typeof a === 'string' && a.toLowerCase().includes(first))) return 'ignored';
    const second = secondAddress(kind);
    if (!second) return 'ignored';

    // A key that may only send cannot read the mail back: say where to find it instead of losing it.
    const notice = `Thư tới hộp thư chính bị trả về. Mở Resend, mục Emails, tìm mã ${id} để đọc thư.`;
    const sent = await resendSend({
        to: second,
        subject: known ? stored.subject : '[Game9K] Thư gửi đội Game9K bị trả về',
        text: known && stored.text ? `(Bản sao: thư tới hộp thư chính bị trả về.)\n\n${stored.text}` : notice,
        ...(known && stored.reply_to?.[0] ? { replyTo: stored.reply_to[0] } : {}),
        tags: { kind: COPY },
        idempotencyKey: `team-mail-copy-${id}`,
    });
    return sent ? 'copied' : 'retry';
}
