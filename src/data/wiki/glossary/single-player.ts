import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'single-player',
    text: {
        vi: {
            title: 'Chế độ 1 người',
            summary: 'Chế độ 1 người là cách chơi mà chỉ mình bạn điều khiển, đấu với máy, với câu đố hoặc với kỷ lục của mình.',
            body: `Bạn chơi theo nhịp riêng, dừng lúc nào cũng được mà không làm ai phải đợi. Mỗi game trên Game9K mặc định mở ở chế độ này. Muốn có bạn chơi cùng thì chọn chế độ hai người, nếu game có.

## Ví dụ

Bạn mở Sudoku, chọn mức Dễ và tự điền từng số. Đó là chế độ 1 người.
`,
            infobox: { 'Cách gọi khác': 'chế độ một người, chơi một mình' },
        },
        en: {
            title: 'Single-player',
            summary: 'Single-player is a way of playing where only you are in control, against the computer, a puzzle or your own record.',
            body: `You play at your own pace and can stop whenever you like without keeping anyone waiting. Every game on Game9K opens this way by default. If you want company, pick the two-player mode in games that have one.

## Example

You open Sudoku, choose Easy and fill in the numbers yourself. That is single-player.
`,
            infobox: { 'Also called': 'solo' },
        },
    },
    gameIds: ['g9k-sudoku'],
    related: ['glossary/two-players-one-device', 'glossary/cooperative-play'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
