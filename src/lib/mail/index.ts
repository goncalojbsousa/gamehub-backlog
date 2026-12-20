/**
 * G2 · Sending email without tying the code to one provider
 * (docs/nghiep-vu/55-bao-tin-studio-va-devlog.md).
 *
 * Game9K has not chosen an email provider yet. Callers use sendMail(); the
 * provider is an adapter picked by MAIL_PROVIDER, sending from MAIL_FROM. No
 * adapter ships here: until the owner picks one (Resend, Amazon SES, Postmark…)
 * and its adapter is added to ADAPTERS, mailReady() is false and nothing is
 * sent. Missing variables also mean off. Tests use setMailTransport().
 *
 * Server only. Never logs an address or a message body.
 */

export interface MailMessage {
    to: string;
    subject: string;
    text: string;
}

/** One provider: true when the provider accepted the message. */
export type MailTransport = (message: MailMessage & { from: string }) => Promise<boolean>;

/**
 * Provider adapters by MAIL_PROVIDER name. Empty on purpose: adding one is a
 * product decision (cost, data location, contract). An adapter reads its own
 * key from the environment and returns null when that key is missing.
 */
const ADAPTERS: Record<string, () => MailTransport | null> = {};

let override: { transport: MailTransport; from: string } | null = null;

/** Replace the transport (tests); null goes back to the environment. */
export function setMailTransport(transport: MailTransport | null, from = 'test@game9k.invalid'): void {
    override = transport ? { transport, from } : null;
}

function configured(): { transport: MailTransport; from: string } | null {
    if (override) return override;
    const name = process.env.MAIL_PROVIDER?.trim().toLowerCase();
    const from = process.env.MAIL_FROM?.trim();
    if (!name || !from) return null;
    const transport = ADAPTERS[name]?.() ?? null;
    return transport ? { transport, from } : null;
}

/** Whether email can go out at all. */
export function mailReady(): boolean {
    return configured() !== null;
}

/** True when the message was accepted. Never throws; off means false. */
export async function sendMail(message: MailMessage): Promise<boolean> {
    const mail = configured();
    if (!mail || !message.to) return false;
    try {
        return await mail.transport({ ...message, from: mail.from });
    } catch (error) {
        console.error('[mail] send failed', error instanceof Error ? error.name : 'error');
        return false;
    }
}
