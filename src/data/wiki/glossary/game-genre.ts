import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'game-genre',
    text: {
        vi: {
            title: 'Thể loại game',
            summary: 'Thể loại game là nhóm các game có cách chơi giống nhau, như giải đố, hành động hay mô phỏng.',
            body: `Thể loại nói về việc bạn làm trong game, không phải về hình ảnh. Hai game cùng có chú cáo Chip vẫn có thể khác thể loại. Một game cũng có thể pha hai thể loại. Biết mình thích thể loại nào thì tìm game mới sẽ nhanh hơn.

## Ví dụ

Bạn thích Sudoku và Dò mìn. Cả hai đều là game giải đố, nên hãy thử thêm Chip Tranh Ô Số.
`,
            infobox: { 'Cách gọi khác': 'thể loại' },
        },
        en: {
            title: 'Game genre',
            summary: 'A game genre is a group of games that play in a similar way, such as puzzle, action or simulation.',
            body: `Genre is about what you do in a game, not how it looks. Two games starring Chip the fox can belong to different genres, and one game can mix two of them. Knowing which genre you enjoy makes it quicker to find something new.

## Example

You like Sudoku and Minesweeper. Both are puzzle games, so Chip Grid Reveal is worth a try.
`,
            infobox: { 'Also called': 'genre' },
        },
    },
    gameIds: ['g9k-grid-reveal'],
    related: ['glossary/puzzle-game', 'glossary/action-game', 'glossary/simulation-game', 'glossary/platform-game', 'glossary/racing-game', 'glossary/quiz-game'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
