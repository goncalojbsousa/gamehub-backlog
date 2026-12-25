import { token } from '@/src/lib/connector/oauth';

export const dynamic = 'force-dynamic';

/** POST /api/oauth/token, called by Claude's servers (docs/nghiep-vu/138). */
export { token as POST };
