/** S4 · Six-digit signing codes, server only (node:crypto). Only the SHA-256 is stored. */
import { createHash, randomInt } from 'node:crypto';

export function newSignCode(): string {
    return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

/** Bound to the form and the signer, so a code means nothing anywhere else. */
export function hashSignCode(verificationId: string, userId: string, code: string): string {
    return createHash('sha256').update(`g9k-expert-sign:${verificationId}:${userId}:${code.trim()}`).digest('hex');
}
