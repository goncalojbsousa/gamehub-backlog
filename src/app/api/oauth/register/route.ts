import { register } from '@/src/lib/connector/oauth';

export const dynamic = 'force-dynamic';

/** POST /api/oauth/register, called by Claude's servers (docs/nghiep-vu/138). */
export { register as POST };
