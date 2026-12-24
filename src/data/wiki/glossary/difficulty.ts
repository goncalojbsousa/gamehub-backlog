import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'difficulty',
    text: {
        vi: {
            title: 'Độ khó',
            summary: 'Độ khó cho biết một màn chơi hoặc một đối thủ thử thách bạn tới mức nào.',
            body: `Nhiều game cho chọn mức Dễ, Vừa hoặc Khó. Mức hợp với bạn là mức làm bạn phải cố một chút nhưng vẫn thấy vui. Bắt đầu ở mức Dễ rồi nâng dần là cách học rất tốt, không có gì phải ngại.

## Ví dụ

Trong Cờ caro, bạn chọn đấu với máy ở mức Dễ, Vừa hoặc Khó. Thắng đều ở mức Dễ thì thử mức Vừa.
`,
            infobox: { 'Cách gọi khác': 'mức chơi' },
        },
        en: {
            title: 'Difficulty',
            summary: 'Difficulty tells you how much a level or an opponent will challenge you.',
            body: `Many games offer Easy, Medium and Hard. The right setting is the one that makes you try a little and still have fun. Starting on Easy and moving up is a very good way to learn, and nothing to be shy about.

## Example

In Gomoku you choose a computer opponent on Easy, Medium or Hard. Once you win steadily on Easy, try Medium.
`,
            infobox: { 'Also called': 'difficulty level' },
        },
    },
    gameIds: ['g9k-co-caro'],
    related: ['glossary/game-level'],
    sources: [],
    commonTitle: ['vi', 'en'],
    updated: '2026-12-24',
} satisfies WikiPage;
