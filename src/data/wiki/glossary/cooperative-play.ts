import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'cooperative-play',
    text: {
        vi: {
            title: 'Chơi đồng đội',
            summary: 'Chơi đồng đội là kiểu chơi mà mọi người cùng một phe, giúp nhau đạt một mục tiêu chung.',
            body: `Khác với đấu nhau, ở đây cả đội cùng thắng hoặc cùng làm lại. Muốn chơi hay thì phải nói chuyện, chia việc và chờ nhau. Trong tiếng Anh, kiểu chơi này hay được gọi tắt là co-op.

## Ví dụ

Trong Chip Rung Chuông Đêm Đông, mỗi bạn giữ một nửa bộ chuông. Phải rung khớp nhau thì mới thành bài.
`,
            infobox: { 'Cách gọi khác': 'chơi hợp tác, co-op' },
        },
        en: {
            title: 'Cooperative play',
            summary: 'Cooperative play, or co-op, means everyone is on the same side and helps to reach one shared goal.',
            body: `Unlike a match against each other, the whole team wins together or tries again together. Playing well takes talking, sharing the work and waiting for one another.

## Example

In Chip Rings the Winter Bells, each player holds half of the bells. Only when you ring them in time with each other does the tune appear.
`,
            infobox: { 'Also called': 'co-op' },
        },
    },
    gameIds: ['g9k-winter-bells'],
    related: ['glossary/two-players-one-device', 'glossary/single-player'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
