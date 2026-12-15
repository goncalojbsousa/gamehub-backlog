/** E1 · Studio invite codes, server only (node:crypto). */
import { createHash } from 'node:crypto';
import { newInviteCode } from '@/src/lib/friends/rules';
import { normaliseCode } from './rules';

export { newInviteCode };

export function hashStudioCode(code: string): string {
    return createHash('sha256').update(`g9k-studio:${normaliseCode(code)}`).digest('hex');
}
