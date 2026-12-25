import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'red-blood-cell',
    text: {
        vi: {
            title: 'Hồng cầu',
            summary: 'Hồng cầu là tế bào máu chở oxygen từ phổi đi khắp cơ thể, và làm cho máu có màu đỏ.',
            body: `Hồng cầu tròn, dẹt, hơi lõm ở giữa, nên dễ uốn mình qua các mạch rất nhỏ. Bên trong chứa đầy hemoglobin, một protein có sắt để giữ oxygen. Mỗi hồng cầu sống tối đa khoảng 120 ngày rồi được thay bằng hồng cầu mới.

## Ví dụ

Khi bạn chạy nhanh, tim đập nhanh hơn để hồng cầu quay vòng nhanh hơn và đưa thêm oxygen tới chân.
`,
            infobox: { 'Cách gọi khác': 'tế bào hồng cầu' },
        },
        en: {
            title: 'Red blood cell',
            summary: 'Red blood cells carry oxygen from the lungs around the body, and they give blood its red colour.',
            body: `They are round and flat with a dip in the middle, so they bend easily through very narrow vessels. Inside they are full of hemoglobin, a protein with iron that holds oxygen. Each one lives for up to about 120 days and is then replaced.

## Example

When you run fast, your heart beats faster so that red blood cells go round more quickly and bring more oxygen to your legs.
`,
            infobox: { 'Also called': 'erythrocyte, red cell' },
        },
    },
    gameIds: ['g9k-heart-beat'],
    related: ['life/red-blood-cell', 'glossary/capillary', 'glossary/white-blood-cell', 'glossary/mitochondrion'],
    newsSlugs: ['heart-beat-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e: 18.3 Erythrocytes', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
