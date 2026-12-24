/**
 * The Resend HTTP API, without its package: send one plain-text mail, read one back.
 * Used by the expert signing codes (src/lib/expert/mailer.ts) and the security reports
 * (src/lib/security-report/). Server only.
 *
 * Off unless RESEND_API_KEY and EXPERT_MAIL_FROM (the verified sender) are set.
 * Never logs an address, a subject or a body: callers get a result, not an error text.
 */
const API = 'https://api.resend.com/emails';
const TIMEOUT_MS = 8000;

export interface ResendMail {
    to: string;
    subject: string;
    text: string;
    replyTo?: string;
    /** Come back in webhook events; ASCII letters, digits, "_" and "-" only. */
    tags?: Record<string, string>;
    /** The same key sent twice is delivered once. */
    idempotencyKey?: string;
}

export interface StoredMail {
    subject: string;
    text: string | null;
    reply_to: string[] | null;
    tags?: { name: string; value: string }[];
}

export const resendReady = (): boolean => Boolean(process.env.RESEND_API_KEY && process.env.EXPERT_MAIL_FROM);

const auth = () => ({ Authorization: `Bearer ${process.env.RESEND_API_KEY}` });

/** True when Resend accepted the mail; false when off, refused, unreachable or too slow. Never throws. */
export async function resendSend(mail: ResendMail): Promise<boolean> {
    if (!resendReady() || !mail.to) return false;
    try {
        const res = await fetch(API, {
            method: 'POST',
            headers: { ...auth(), 'Content-Type': 'application/json', ...(mail.idempotencyKey ? { 'Idempotency-Key': mail.idempotencyKey } : {}) },
            body: JSON.stringify({
                from: process.env.EXPERT_MAIL_FROM,
                to: [mail.to],
                subject: mail.subject,
                text: mail.text,
                ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
                ...(mail.tags ? { tags: Object.entries(mail.tags).map(([name, value]) => ({ name, value })) } : {}),
            }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!res.ok) console.error(`[mail] Resend refused a mail: HTTP ${res.status}`);
        return res.ok;
    } catch (error) {
        console.error(`[mail] Resend unreachable: ${error instanceof Error ? error.name : 'error'}`);
        return false;
    }
}

/**
 * A mail Resend sent earlier. `forbidden` when the key may only send (its default "Sending access"),
 * `failed` when it may work later. Never throws.
 */
export async function resendGet(id: string): Promise<StoredMail | 'forbidden' | 'failed'> {
    try {
        const res = await fetch(`${API}/${encodeURIComponent(id)}`, { headers: auth(), signal: AbortSignal.timeout(TIMEOUT_MS) });
        if (res.ok) return (await res.json()) as StoredMail;
        return res.status === 401 || res.status === 403 ? 'forbidden' : 'failed';
    } catch {
        return 'failed';
    }
}
