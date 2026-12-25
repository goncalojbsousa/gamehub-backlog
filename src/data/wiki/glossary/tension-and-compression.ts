import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'tension-and-compression',
    text: {
        vi: {
            title: 'Lực kéo và lực nén',
            summary: 'Lực kéo làm một vật bị căng dài ra, còn lực nén ép vật đó ngắn lại.',
            body: `Trong mọi cây cầu, có phần đang bị kéo và có phần đang bị nén. Dây cáp chịu kéo rất giỏi nhưng không chịu được nén, còn đá thì ngược lại. Ghép các thanh thành hình tam giác giúp khung cầu không bị xô lệch.

## Ví dụ

Đặt một cây thước dẻo gác qua hai quyển sách rồi ấn nhẹ ở giữa: mặt trên bị nén, mặt dưới bị kéo.
`,
            infobox: { 'Cách gọi khác': 'lực căng và lực ép' },
        },
        en: {
            title: 'Tension and compression',
            summary: 'Tension is a pull that stretches something, while compression is a push that squeezes it shorter.',
            body: `In every bridge some parts are being pulled and others are being pressed. Cables are very good under tension but useless under compression, and stone is the other way round. Joining bars into triangles keeps a frame from leaning over.

## Example

Rest a bendy ruler across two books and press gently in the middle: the top side is compressed and the bottom side is stretched.
`,
        },
    },
    gameIds: ['g9k-bridge-builder'],
    related: ['glossary/gravity'],
    sources: [
        { title: 'TeachEngineering: Bridging the Gaps', url: 'https://teachengineering.org/lessons/view/cub_brid_lesson01', accessed: '2026-12-24' },
        { title: 'TeachEngineering: Polygons, Angles and Trusses, Oh My!', url: 'https://teachengineering.org/lessons/view/cub_polygons_angles_trusses_lesson01', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
