/** E1 · Studio invite codes, server only (node:crypto). */
import { createHash } from 'node:crypto';
import { newInviteCode } from '@/src/lib/friends/rules';
import { normaliseCode } from './rules';

export { newInviteCode };

export function hashStudioCode(code: string): string {
    return createHash('sha256').update(`g9k-studio:${normaliseCode(code)}`).digest('hex');
}

/** Member codes hash with their own prefix, so a studio-opening code never lets anyone join, nor the reverse. */
export function hashMemberCode(code: string): string {
    return createHash('sha256').update(`g9k-studio-member:${normaliseCode(code)}`).digest('hex');
}
