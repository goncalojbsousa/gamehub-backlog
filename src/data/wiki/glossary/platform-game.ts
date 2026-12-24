import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'platform-game',
    text: {
        vi: {
            title: 'Game đi cảnh',
            summary: 'Game đi cảnh là thể loại mà nhân vật chạy và nhảy qua các bậc, khe và chướng ngại vật.',
            body: `Tên tiếng Anh “platform” nghĩa là bục hay bậc đứng. Bí quyết là canh đúng lúc nhảy và nhìn trước chỗ sẽ đáp xuống. Nhiều game có nhảy đôi: bấm thêm một lần khi đang ở trên không để bay xa hơn.

## Ví dụ

Trong Chip Khám Phá Cơ Thể, Chip thu nhỏ rồi chạy và nhảy đôi qua phổi, dạ dày và nhiều cơ quan khác.
`,
            infobox: { 'Cách gọi khác': 'game nhảy bậc, platformer' },
        },
        en: {
            title: 'Platform game',
            summary: 'A platform game is a genre where a character runs and jumps across ledges, gaps and obstacles.',
            body: `The name comes from the platforms you land on. The secret is to time each jump and look ahead to where you will come down. Many games have a double jump: press once more in the air to go further.

## Example

In Chip Explores the Body, a tiny Chip runs and double-jumps through the lungs, the stomach and other organs.
`,
            infobox: { 'Also called': 'platformer' },
        },
    },
    gameIds: ['g9k-chip-runner'],
    related: ['glossary/game-genre', 'glossary/action-game'],
    newsSlugs: ['chip-runner-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
