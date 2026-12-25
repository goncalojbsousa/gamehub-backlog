/**
 * S7 · The "what does my child play" line on /parents (doc 20 §4). Under
 * `MIN_VERIFIED_TO_SAY` expert-verified games the page keeps its plain
 * sentence: a handful of games is no reason to sound bigger than we are.
 */
export const MIN_VERIFIED_TO_SAY = 10;

const PLAIN = {
    vi: 'Chúng tôi chưa chơi hết từng game.',
    en: 'We have not played every game to the end.',
} as const;

const VERIFIED = {
    vi: '{n} game đã được tiến sĩ chuyên môn chơi thử và ký xác nhận; các game còn lại chúng tôi chưa chơi hết.',
    en: '{n} games have been test-played and signed off by experts holding a doctorate in the field; we have not played every other game to the end.',
} as const;

export function verifiedSentence(lang: 'vi' | 'en', verified: number): string {
    const n = Number.isFinite(verified) ? Math.max(0, Math.floor(verified)) : 0;
    if (n < MIN_VERIFIED_TO_SAY) return PLAIN[lang];
    return VERIFIED[lang].replace('{n}', n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US'));
}

/** The catalogue line with its last sentence swapped for `verifiedSentence`. */
export function catalogueLine(line: string, lang: 'vi' | 'en', verified: number): string {
    return line.endsWith(PLAIN[lang]) ? line.slice(0, line.length - PLAIN[lang].length) + verifiedSentence(lang, verified) : line;
}
