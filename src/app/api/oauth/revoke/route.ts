import { revoke } from '@/src/lib/connector/oauth';

export const dynamic = 'force-dynamic';

/** POST /api/oauth/revoke, called by Claude's servers (docs/nghiep-vu/138). */
export { revoke as POST };
