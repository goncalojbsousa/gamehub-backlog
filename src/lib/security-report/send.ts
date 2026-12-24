/**
 * Security reports leave by email and are kept nowhere on Game9K: no table, no log line with their
 * content (docs/nghiep-vu/126-bounty-game9k.md). Server only.
 *
 * SECURITY_REPORT_TO  where reports go first; the site's own address when unset.
 * ADMIN_EMAIL         the second address, see src/lib/mail/two-step.ts.
 */
import { sendToTeam } from '@/src/lib/mail/two-step';
import type { SecurityReport } from './rules';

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
export const sendReport = (r: SecurityReport, id: string): Promise<boolean> =>
    sendToTeam('security-report', { ...reportText(r, id), ...(r.email ? { replyTo: r.email } : {}) });
