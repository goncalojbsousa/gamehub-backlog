import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'bacteria',
    text: {
        vi: {
            title: 'Vi khuẩn',
            summary: 'Vi khuẩn là sinh vật rất nhỏ, mỗi con chỉ gồm một tế bào, và có mặt gần như ở khắp nơi.',
            body: `Chúng sống trong đất, nước, không khí và cả trên cơ thể bạn. Phần lớn vi khuẩn vô hại, nhiều loại còn có ích, chỉ một số ít gây bệnh. Tế bào vi khuẩn không có nhân như tế bào người.

## Ví dụ

Vi khuẩn lactic biến sữa thành sữa chua và giúp dưa cải muối có vị chua.
`,
        },
        en: {
            title: 'Bacteria',
            summary: 'Bacteria are very small living things, each made of a single cell, and they live almost everywhere.',
            body: `They are in soil, water, air and even on your body. Most are harmless and many are helpful, while only a small number cause disease. Unlike human cells, a bacterial cell has no nucleus.

## Example

Lactic acid bacteria turn milk into yogurt and give pickled cabbage its sour taste.
`,
            infobox: { 'Also called': 'bacterium' },
        },
    },
    gameIds: ['g9k-immune-team', 'g9k-pond-drop'],
    related: ['life/bacteria', 'glossary/cell', 'glossary/virus', 'glossary/white-blood-cell'],
    newsSlugs: ['immune-team-guide', 'pond-drop-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Bacteria', url: 'https://www.genome.gov/genetics-glossary/Bacteria', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
