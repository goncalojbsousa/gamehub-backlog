import { llmsResponse } from '@/src/lib/seo/llms';

/** At most 10 minutes, like the shelves (5 in practice: the studio games read behind it): a hidden game leaves soon. */
export const dynamic = 'force-static';
export const revalidate = 600;

/** GET /llms.txt — Game9K for AI search, in Vietnamese (src/lib/seo/llms.ts). */
export function GET(): Promise<Response> {
    return llmsResponse('vi');
}
