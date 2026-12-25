/**
 * S4 · Sends the signing code by email. Replaceable (setExpertMailer), so tests
 * use a fake and the deployment can switch provider without touching callers.
 *
 * Default: the Resend HTTP API when RESEND_API_KEY and EXPERT_MAIL_FROM are
 * set (no new package); otherwise, outside production, the code is written to
 * the server log for local testing; in production without a mailer, sending
 * fails and nobody can sign (the code is never shown on screen).
 */
import { resendReady, resendSend } from '@/src/lib/mail/resend';

export interface SignCodeMail {
    to: string;
    code: string;
    gameTitle: string;
    buildVersion: string;
    minutes: number;
    /** The kind of form the code signs; the verification form when left out. */
    form?: 'verification' | 'knowledge';
}

export type ExpertMailer = (mail: SignCodeMail) => Promise<boolean>;

export function signCodeText(m: SignCodeMail): { subject: string; text: string } {
    return {
        subject: `Game9K · Mã ký ${m.form === 'knowledge' ? 'kiểm chứng kiến thức' : 'xác nhận'} ${m.code}`,
        text: [
            `Mã ký phiếu ${m.form === 'knowledge' ? 'kiểm chứng kiến thức' : 'xác nhận'} của bạn: ${m.code}`,
            `Game: ${m.gameTitle} · bản ${m.buildVersion}`,
            `Mã dùng một lần, hết hạn sau ${m.minutes} phút.`,
            'Nếu bạn không yêu cầu mã này, hãy bỏ qua thư.',
        ].join('\n'),
    };
}

const resendMailer: ExpertMailer = (m) => resendSend({ to: m.to, ...signCodeText(m) });

const logMailer: ExpertMailer = async (m) => {
    console.info(`[expert] sign code for ${m.gameTitle} ${m.buildVersion}: ${m.code} (not sent: no mailer configured)`);
    return true;
};

function defaultMailer(): ExpertMailer | null {
    if (resendReady()) return resendMailer;
    if (process.env.NODE_ENV !== 'production') return logMailer;
    return null;
}

let override: ExpertMailer | null = null;

/** Replace the mailer (tests, or another provider); null goes back to the default. */
export function setExpertMailer(mailer: ExpertMailer | null): void {
    override = mailer;
}

/** True when the mail went out. Never throws. */
export async function sendSignCode(mail: SignCodeMail): Promise<boolean> {
    const mailer = override ?? defaultMailer();
    if (!mailer || !mail.to) return false;
    try {
        return await mailer(mail);
    } catch (error) {
        console.error('[expert] sign code mail failed', error instanceof Error ? error.message : error);
        return false;
    }
}
