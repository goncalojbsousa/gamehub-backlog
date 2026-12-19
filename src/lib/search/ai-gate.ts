/**
 * Who may have their finder question read by a language model (Groq or
 * Claude, see ai-reader.ts). Only a signed-in account whose declared birth
 * year makes it an adult: guests, accounts without a birth year and anyone
 * under 18 are read by the word reader on our own server, so their typed text
 * never leaves Game9K (docs/quy-tac/02 A7; Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15, see
 * docs/nghiep-vu/47-luat-du-lieu-ca-nhan-2026.md).
 *
 * Pure, so tests can load it without the server.
 */
import { isMinor, vnYear } from '@/src/lib/player/age';

export interface FinderAsker {
    birthYear: number | null | undefined;
}

export function aiAllowedFor(asker: FinderAsker | null | undefined, year: number = vnYear()): boolean {
    if (!asker) return false;
    const { birthYear } = asker;
    if (typeof birthYear !== 'number' || !Number.isInteger(birthYear)) return false;
    return !isMinor(birthYear, year);
}
