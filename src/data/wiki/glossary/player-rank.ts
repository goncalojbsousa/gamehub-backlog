import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'player-rank',
    text: {
        vi: {
            title: 'Cấp bậc',
            summary: 'Cấp bậc người chơi cho biết bạn đã đi được bao xa trên Game9K, tính từ tổng điểm kinh nghiệm.',
            body: `Có 9 cấp, mỗi cấp mang một tên, từ “Hạt Giống” tới “Người Gieo Ánh Sáng”. Những cấp đầu lên nhanh, càng về sau càng cần nhiều XP. Cấp đã đạt thì giữ mãi, nghỉ chơi vài tuần cũng không bị tụt.

## Ví dụ

Bạn đủ 100 XP và chuyển từ cấp 1 “Hạt Giống” lên cấp 2 “Mầm Xanh”.
`,
            infobox: { 'Cách gọi khác': 'cấp bậc người chơi' },
        },
        en: {
            title: 'Player rank',
            summary: 'Your player rank shows how far you have come on Game9K, based on all the experience points you have earned.',
            body: `There are 9 ranks, each with its own title, from a small seed to someone who sows light. The first ones come quickly and later ones need more XP. A rank you have reached is yours to keep, even if you take a few weeks off.

## Example

You reach 100 XP and move up from rank 1 to rank 2.
`,
            infobox: { 'Also called': 'rank' },
        },
    },
    related: ['world/levels', 'glossary/experience-points', 'glossary/game-level'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
