import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'photosynthesis',
    text: {
        vi: {
            title: 'Quang hợp',
            summary: 'Quang hợp là cách cây xanh dùng ánh sáng, nước và khí carbon dioxide để làm ra đường và khí oxygen.',
            body: `Nước đi từ rễ lên, carbon dioxide vào lá qua những lỗ rất nhỏ gọi là khí khổng. Cây giữ đường để lớn và thả oxygen ra ngoài. Tảo và một số vi khuẩn cũng quang hợp được.

## Ví dụ

Đặt một nhánh rong trong cốc nước dưới nắng. Những bọt khí nhỏ bám trên lá phần lớn là oxygen do quang hợp tạo ra.
`,
        },
        en: {
            title: 'Photosynthesis',
            summary: 'Photosynthesis is how green plants use light, water and carbon dioxide to make sugar and oxygen.',
            body: `Water rises from the roots, and carbon dioxide enters the leaf through tiny openings called stomata. The plant keeps the sugar to grow and lets the oxygen out. Algae and some bacteria can do it too.

## Example

Put a sprig of waterweed in a glass of water in the sun. The little bubbles on its leaves are mostly oxygen made by photosynthesis.
`,
        },
    },
    gameIds: ['g9k-leaf-cell', 'g9k-rice-field'],
    related: ['life/photosynthesis', 'glossary/chloroplast', 'glossary/renewable-energy', 'glossary/chemical-reaction'],
    newsSlugs: ['leaf-cell-guide', 'rice-field-guide'],
    sources: [
        { title: 'OpenStax Biology 2e: 8.1 Overview of Photosynthesis', url: 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
