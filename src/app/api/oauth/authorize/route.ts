import { authorize } from '@/src/lib/connector/oauth';

export const dynamic = 'force-dynamic';

/** GET /api/oauth/authorize: where Claude sends the player; the consent page is /oauth/authorize (docs/nghiep-vu/138). */
export { authorize as GET };
