import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'chloroplast',
    text: {
        vi: {
            title: 'Lục lạp',
            summary: 'Lục lạp là bộ phận nhỏ màu xanh trong tế bào cây, nơi cây dùng ánh sáng để làm ra đường.',
            body: `Màu xanh của lục lạp đến từ chất diệp lục, chất bắt lấy ánh sáng. Vì có rất nhiều lục lạp nên lá cây trông xanh. Tế bào động vật không có lục lạp, vì thế chúng ta phải ăn để có năng lượng.

## Ví dụ

Rễ cây nằm trong đất tối, thường không có lục lạp, nên rễ hay có màu trắng hoặc nâu chứ không xanh như lá.
`,
        },
        en: {
            title: 'Chloroplast',
            summary: 'A chloroplast is a tiny green part of a plant cell where the plant uses light to make sugar.',
            body: `The green comes from chlorophyll, the substance that catches light. Leaves look green because they hold so many chloroplasts. Animal cells have none, which is why we need to eat to get energy.

## Example

Roots grow in dark soil and usually have no chloroplasts, so they tend to be white or brown rather than green like leaves.
`,
            infobox: { 'Also called': 'chloroplasts' },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['life/photosynthesis', 'glossary/photosynthesis', 'glossary/cell', 'glossary/mitochondrion'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'OpenStax Biology 2e: 8.1 Overview of Photosynthesis', url: 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e: 4.3 Eukaryotic Cells', url: 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
