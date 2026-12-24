import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'game-level',
    text: {
        vi: {
            title: 'Cấp độ',
            summary: 'Cấp độ, hay màn chơi, là một chặng trong game; qua chặng này thì mở chặng sau, thường khó hơn một chút.',
            body: `Chia game thành nhiều màn giúp bạn học từng kỹ năng một. Màn đầu thường dễ để bạn quen tay, các màn sau thêm luật mới hoặc bài toán khó hơn. Đừng nhầm với cấp bậc người chơi, là thứ tăng theo điểm kinh nghiệm chứ không theo màn.

## Ví dụ

Chip Taxi Xếp Xe có 40 màn: màn đầu chỉ cần dời vài chiếc xe, màn cuối phải tính trước nhiều nước.
`,
            infobox: { 'Cách gọi khác': 'màn chơi, level' },
        },
        en: {
            title: 'Game level',
            summary: 'A game level is one stage of a game; clear it and the next one opens, usually a little harder.',
            body: `Splitting a game into levels lets you learn one skill at a time. The first levels are easy so you can get used to the controls, and later ones add new rules or tougher problems. It is different from your player rank, which grows with experience points, not with levels cleared.

## Example

Chip Taxi Puzzle has 40 levels: in the first you move only a few cars, in the last you must plan many moves ahead.
`,
            infobox: { 'Also called': 'level, stage' },
        },
    },
    gameIds: ['g9k-chip-taxi-puzzle'],
    related: ['glossary/difficulty', 'glossary/player-rank'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
