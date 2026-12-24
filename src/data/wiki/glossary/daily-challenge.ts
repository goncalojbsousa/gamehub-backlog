import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'daily-challenge',
    text: {
        vi: {
            title: 'Thử thách ngày',
            summary: 'Thử thách ngày là một nhiệm vụ nhỏ, mỗi ngày một game, giống nhau cho tất cả người chơi.',
            body: `Nhiệm vụ có thể là đạt một số điểm, chơi xong vài lượt hoặc chơi vài phút. Vì ai cũng nhận cùng một đề nên bạn dễ rủ người nhà làm chung. Hôm nào bận thì bỏ qua cũng không sao.

## Ví dụ

Hôm nay thử thách là chơi xong 3 lượt Ghép số 2048. Cả nhà cùng làm rồi kể nhau nghe ai đi xa nhất.
`,
            infobox: { 'Cách gọi khác': 'thử thách mỗi ngày' },
        },
        en: {
            title: 'Daily challenge',
            summary: 'The daily challenge is one small task a day, in one game, the same for every player.',
            body: `The task may be to reach a score, finish a few rounds or play for a few minutes. Because everyone gets the same one, it is easy to do it together as a family. If you are busy one day, skipping it is fine.

## Example

Today’s challenge is to finish 3 rounds of 2048 Number Merge. Everyone at home tries it, then you compare how far you got.
`,
        },
    },
    gameIds: ['g9k-2048'],
    related: ['world/daily-challenge', 'glossary/experience-points', 'glossary/day-streak'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
