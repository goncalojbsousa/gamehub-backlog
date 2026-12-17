/**
 * "Bốn tín hiệu" · Vietnamese text for link previews (crawlers send no language) and the share card.
 * The page itself uses the `signals.*` strings of the 12 languages.
 */

import { chapterOf } from './campaign';

export const SIGNALS_TITLE = 'Bốn tín hiệu';
export const SIGNALS_MOTTO = 'Khoa học thật, không bịa';

export const SIGNALS_META = {
    title: 'Bốn tín hiệu (21/12 – 17/01) — Game9K',
    description:
        'Đêm Đông chí, Chíp bắt được một tín hiệu lạ gồm 4 mảnh. Mỗi tuần cả nhóm giải mã một chữ: chơi game góp lửa, mở thêm điều mới, kiểm chứng tin vũ trụ, thử phòng thí nghiệm quỹ đạo. Miễn phí, phần thưởng chỉ là huy hiệu và đồ trang trí, ai làm đủ cũng đạt.',
} as const;

export interface SignalCard {
    title: string;
    headline: string;
    word: string;
    chapter: number;
    description: string;
}

/** "Bạn của bạn đã giải mã chữ “Sinh tồn” · Bốn tín hiệu". Never a real name. */
export function signalCopy(chapter: number, who: string | null): SignalCard | null {
    const c = chapterOf(chapter);
    if (!c) return null;
    const headline = `${who ?? 'Bạn của bạn'} đã giải mã chữ “${c.word}”`;
    return {
        title: `${headline} · ${SIGNALS_TITLE}`,
        headline,
        word: c.word,
        chapter: c.n,
        description: `${SIGNALS_MOTTO}. Chiến dịch ${SIGNALS_TITLE} trên Game9K, 21/12 – 17/01: mỗi tuần một chữ, cả nhóm cùng giải mã. Miễn phí, ai làm đủ cũng đạt.`,
    };
}
