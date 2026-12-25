/**
 * What may not be sent as one's own words under an article (doc 140 §4). These words become public, so a
 * personal detail is refused with a hint rather than covered (doc 95 covers, because those stay private).
 * Filters miss things: every comment still waits for an admin.
 */
import { FORBIDDEN } from '@/src/lib/chip/talk-filter';
import { maskPersonal } from '@/src/lib/game-voice/mask';

const word = (body: string) => new RegExp(`(?<![\\p{L}\\p{N}])(?:${body})(?![\\p{L}\\p{N}])`, 'iu');

/** Swearing and insults. Written with accents where the bare letters are an ordinary word ("lon", "cac", "deo"). */
const RUDE = word(
    [
        'địt|đụ|đù|đéo|đếch|lồn|cặc|buồi|đĩ|điếm|vãi (?:lồn|cặc|đái|l)|đ[iị]t m[eẹ]|du ma|đụ má|đù má|mẹ kiếp|mẹ mày|bố mày|má mày|tổ sư',
        'đm|dm|đkm|dkm|đcm|dcm|đmm|dmm|vcl|vkl|vl|vlz|clgt|cmm|cmnr',
        'đồ ngu|thằng ngu|con ngu|ngu ngốc|ngu vl|óc chó|thằng chó|chó chết|khốn nạn|mất dạy|súc vật|đi chết đi',
        '(?:mother)?f+u+c+k\\w*|sh[i1]t\\w*|bullshit|b[i1]tch\\w*|ass ?hole\\w*|cunts?|dickhead|bastards?|sluts?|whores?|n[i1]gg\\w+|fagg?ots?|retard(?:ed|s)?|kys|kill yourself|stfu|wtf',
    ].join('|'),
);

/** Game9K does not name other game sites on its pages. */
const OTHER_SITES = word('poki|crazy ?games?|y8|friv|gamevui|game ?vui|kizi|miniclip|coolmath ?games?|armor ?games|kongregate|newgrounds|itch\\.?io|roblox');

export type ScreenResult = { ok: true; text: string } | { ok: false; why: 'personal' | 'words' };

export function screenText(raw: string): ScreenResult {
    const { text, masked } = maskPersonal(raw);
    if (masked) return { ok: false, why: 'personal' };
    const plain = text.normalize('NFC');
    // "f.u.c.k", "đ m": single letters set apart are read together too.
    const joined = plain.replace(/(?<![\p{L}\p{N}])\p{L}(?:[\s._*-]+\p{L}(?![\p{L}\p{N}]))+/gu, (m) => m.replace(/[\s._*-]+/g, ''));
    return [FORBIDDEN, RUDE, OTHER_SITES].some((re) => re.test(plain) || re.test(joined)) ? { ok: false, why: 'words' } : { ok: true, text: plain };
}
