import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'play-round',
    text: {
        vi: {
            title: 'Lượt chơi',
            summary: 'Lượt chơi là một lần chơi trọn vẹn, từ lúc bắt đầu tới khi thắng, thua hoặc hết giờ.',
            body: `Mỗi lượt chơi có điểm bắt đầu và điểm kết thúc rõ ràng. Có lượt chỉ dài một phút, có lượt dài nửa tiếng, tuỳ game. Hết một lượt là lúc hợp nhất để nghỉ mắt, uống nước hoặc rủ người khác chơi cùng.

## Ví dụ

Trong Xây tháp, một lượt bắt đầu khi bạn thả tầng nhà đầu tiên và kết thúc khi có ba tầng bị rơi.
`,
            infobox: { 'Cách gọi khác': 'ván chơi, ván game' },
        },
        en: {
            title: 'Play round',
            summary: 'A play round is one complete go at a game, from the start until you win, lose or run out of time.',
            body: `Every round has a clear beginning and a clear end. Some last a minute, others half an hour, depending on the game. The end of a round is the best moment to rest your eyes, drink some water or invite someone to join you.

## Example

In Tower Builder, a round begins when you drop the first floor and ends when three floors have fallen.
`,
            infobox: { 'Also called': 'round' },
        },
    },
    gameIds: ['g9k-xay-thap'],
    related: ['glossary/personal-best', 'glossary/leaderboard'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
