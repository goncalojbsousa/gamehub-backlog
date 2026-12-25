import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'experience-points',
    text: {
        vi: {
            title: 'Điểm kinh nghiệm',
            summary: 'Điểm kinh nghiệm, viết tắt là XP, là điểm cộng dồn khi bạn hoàn thành việc gì đó trên Game9K.',
            body: `Bạn nhận XP khi chơi xong một lượt, thử một game mới, phá kỷ lục của mình hoặc làm xong thử thách ngày. Mỗi loại có mức tối đa trong ngày, nên chơi thật lâu không phải là cách hay để có nhiều XP. XP đã có thì không bị trừ đi.

## Ví dụ

Bạn thử một game lần đầu và chơi xong một lượt. Bạn nhận XP cho cả hai việc: thử game mới và xong lượt.
`,
            infobox: { 'Cách gọi khác': 'XP' },
        },
        en: {
            title: 'Experience points',
            summary: 'Experience points, or XP, are points that add up each time you get something done on Game9K.',
            body: `You earn XP for finishing a round, trying a new game, beating your own record or completing the daily challenge. Each kind has a daily limit, so playing for hours is not a good way to collect more. XP you have earned is never taken away.

## Example

You try a game for the first time and finish a round. You get XP for both: trying something new and finishing.
`,
            infobox: { 'Also called': 'XP' },
        },
    },
    related: ['world/levels', 'glossary/player-rank', 'glossary/daily-challenge'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
