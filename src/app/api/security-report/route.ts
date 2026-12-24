import { refuseBanned } from '@/src/lib/auth/active-user';
import { handleReport } from '@/src/lib/security-report/handle';

/** POST /api/security-report: a report from /security, sent by email. A banned account still has the email address on the page. */
export async function POST(request: Request) {
    const banned = await refuseBanned();
    if (banned) return banned;
    return handleReport(request);
}
