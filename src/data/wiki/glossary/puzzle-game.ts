import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'puzzle-game',
    text: {
        vi: {
            title: 'Game giải đố',
            summary: 'Game giải đố là thể loại mà bạn thắng bằng suy nghĩ: quan sát, suy luận và thử từng cách.',
            body: `Phần lớn game giải đố cho bạn thời gian để nghĩ, không cần tay nhanh. Bạn tập nhìn ra quy luật và tính trước vài bước. Khi bí, thử làm ngược từ kết quả mình muốn.

## Ví dụ

Trong Chip Thám Tử Qua Sông, bạn phải nghĩ xem ai lên đò trước để không ai gặp rắc rối ở hai bờ.
`,
            infobox: { 'Cách gọi khác': 'giải đố' },
        },
        en: {
            title: 'Puzzle game',
            summary: 'A puzzle game is a genre you win by thinking: observing, reasoning and testing ideas.',
            body: `Most puzzle games give you time to think and do not need fast hands. You practise spotting patterns and planning a few steps ahead. When you are stuck, try working backwards from the result you want.

## Example

In Chip the River Detective, you work out who should cross first so that nobody gets into trouble on either bank.
`,
            infobox: { 'Also called': 'puzzle' },
        },
    },
    gameIds: ['g9k-river-detective'],
    related: ['glossary/game-genre'],
    newsSlugs: ['river-detective-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
