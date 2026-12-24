import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'simulation-game',
    text: {
        vi: {
            title: 'Game mô phỏng',
            summary: 'Game mô phỏng là thể loại cho bạn điều khiển một phần của thế giới thật ở dạng đơn giản hơn.',
            body: `Bạn chăm một ruộng lúa, giữ nhịp tim hay cấp điện cho cả thành phố, rồi xem chuyện gì xảy ra khi thay đổi một thứ. Mô phỏng luôn bỏ bớt chi tiết để dễ hiểu, nên không giống hệt ngoài đời. Điểm hay là bạn được thử sai mà không hỏng gì thật.

## Ví dụ

Trong Chip Chăm Ruộng Lúa, bạn chỉnh mực nước và nhìn màu lá để biết cây đang thiếu chất gì.
`,
            infobox: { 'Cách gọi khác': 'mô phỏng' },
        },
        en: {
            title: 'Simulation game',
            summary: 'A simulation game lets you run a piece of the real world in a simpler form.',
            body: `You look after a rice field, keep a heart beating in time or power a whole city, and see what happens when you change one thing. A simulation always leaves out details to stay clear, so it is never exactly like real life. The good part is that you can make mistakes without breaking anything real.

## Example

In Chip and the Rice Field, you adjust the water and read the colour of the leaves to learn what the plant is missing.
`,
            infobox: { 'Also called': 'simulation' },
        },
    },
    gameIds: ['g9k-rice-field', 'g9k-light-city'],
    related: ['glossary/game-genre', 'glossary/photosynthesis'],
    newsSlugs: ['rice-field-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
