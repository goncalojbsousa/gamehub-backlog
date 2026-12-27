/** How a greeting is set on the cake's wall: one line or two, squeezed only when it would not fit. Pure. */

/** Rough width in "latin letters": CJK, kana, hangul and fullwidth signs take about two. */
export function wishWidth(text: string): number {
    let n = 0;
    for (const ch of text) n += /[\u1100-\u11ff\u3000-\u9fff\uac00-\ud7af\uff00-\uff60]/.test(ch) ? 1.9 : 1;
    return n;
}

export function wishLines(message: string): string[] {
    const text = message.trim().replace(/\s+/g, ' ');
    if (!text) return [];
    if (wishWidth(text) <= 22) return [text];
    // Break at the space closest to the middle; a greeting without one (Chinese, Japanese) is cut in the middle.
    const letters = [...text], mid = letters.length / 2;
    const spaces = letters.flatMap((ch, i) => (ch === ' ' ? [i] : []));
    const at = spaces.length ? spaces.reduce((a, b) => (Math.abs(b - mid) < Math.abs(a - mid) ? b : a)) : Math.ceil(mid);
    return [letters.slice(0, at).join('').trim(), letters.slice(at).join('').trim()].filter(Boolean);
}
