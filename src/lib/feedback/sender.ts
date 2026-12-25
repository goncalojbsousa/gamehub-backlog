import { createHash } from 'node:crypto';
import { headers } from 'next/headers';

/**
 * Who is sending, without knowing who they are: SHA-256 of IP, Vietnam date and AUTH_SECRET.
 * It changes every day and the IP itself is never stored. Only for the rate limits of
 * /feedback and of the tags and "+1" of a game (docs/nghiep-vu/95-gop-y-theo-game.md).
 */
export async function senderKeyOf(): Promise<string> {
    const h = await headers();
    const ip = (h.get('x-forwarded-for') ?? '').split(',')[0].trim() || h.get('x-real-ip') || 'unknown';
    const day = new Date(Date.now() + 7 * 3600_000).toISOString().slice(0, 10);
    return createHash('sha256').update(`g9k-feedback:${day}:${ip}:${process.env.AUTH_SECRET ?? ''}`).digest('hex');
}
