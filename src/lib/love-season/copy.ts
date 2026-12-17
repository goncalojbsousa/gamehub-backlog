/**
 * "Mùa Yêu Thương" · Vietnamese text for link previews (crawlers send no language) and the share
 * card. The page uses the `love.*` strings of the 12 languages. Messages are the gist in plain words:
 * never a verbatim quotation of scripture, never a chapter and verse (luật A6).
 */

import { chapterOf } from './campaign';

export const SEASON_TITLE = 'Mùa Yêu Thương';

export const SEASON_META = {
    title: 'Mùa Yêu Thương (21/12 – 10/01) — Game9K',
    description:
        'Ba tuần từ Đông chí tới hết Mùa Giáng Sinh: cùng nhóm bạn và gia đình chơi game để thắp sáng hành tinh, thương nhau bằng việc làm, ngước nhìn bầu trời thật. Mời mọi người. Miễn phí, chỉ có huy hiệu và đồ trang trí, ai làm đủ cũng đạt.',
} as const;

const NAMES: Record<number, string> = { 1: 'Ánh sáng', 2: 'Thương nhau', 3: 'Theo ngôi sao' };
const LINES: Record<number, string> = {
    1: 'Đêm dài nhất rồi cũng qua. Ánh sáng đến cho mọi người.',
    2: 'Thương nhau bằng việc làm, không chỉ bằng lời.',
    3: 'Người khôn ngoan ngước nhìn bầu trời rồi lên đường tìm hiểu.',
};

export interface SeasonCard {
    title: string;
    headline: string;
    name: string;
    line: string;
    chapter: number;
    description: string;
}

/** "Bạn của bạn đã hoàn thành “Ánh sáng” · Mùa Yêu Thương". Never a real name. */
export function seasonCopy(chapter: number, who: string | null): SeasonCard | null {
    const c = chapterOf(chapter);
    if (!c) return null;
    const headline = `${who ?? 'Bạn của bạn'} đã hoàn thành “${NAMES[c.n]}”`;
    return {
        title: `${headline} · ${SEASON_TITLE}`,
        headline,
        name: NAMES[c.n],
        line: LINES[c.n],
        chapter: c.n,
        description: `${LINES[c.n]} ${SEASON_TITLE} trên Game9K, 21/12 – 10/01: chơi cùng nhóm bạn và gia đình. Mời mọi người, miễn phí, ai làm đủ cũng đạt.`,
    };
}
