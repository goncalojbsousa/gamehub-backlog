/** Search inside the wiki. Light and pure: the browser imports it; the list itself comes from /api/wiki/<vi|en> when the box is used. */
export interface WikiSearchItem {
    /** Address without its language. */
    href: string;
    title: string;
    summary: string;
    category: string;
    /** The title in the other language, so "black hole" finds the Vietnamese page. */
    also?: string;
}

/** Lower case, no diacritics, đ → d: "trong luc" finds "Trọng lực". */
export const foldWiki = (value: string): string =>
    value
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/đ/g, 'd')
        .replace(/[^\p{L}\p{N}]+/gu, ' ')
        .trim();

/** Every word typed must be there; titles count before summaries. */
export function searchWiki(items: readonly WikiSearchItem[], query: string, limit = 8): WikiSearchItem[] {
    const typed = foldWiki(query);
    if (!typed) return [];
    const words = typed.split(' ');
    return items
        .map((item) => {
            const titles = [item.title, item.also ?? ''].map(foldWiki);
            const all = `${titles.join(' ')} ${foldWiki(item.summary)}`;
            if (!words.every((w) => all.includes(w))) return { item, score: 0 };
            if (titles.some((t) => t === typed)) return { item, score: 4 };
            if (titles.some((t) => t.startsWith(typed))) return { item, score: 3 };
            return { item, score: titles.some((t) => words.every((w) => t.includes(w))) ? 2 : 1 };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((x) => x.item);
}
