import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'white-blood-cell',
    text: {
        vi: {
            title: 'Bạch cầu',
            summary: 'Bạch cầu là những tế bào máu giúp cơ thể chống lại vi khuẩn, virus và dọn dẹp tế bào hỏng.',
            body: `Có nhiều loại bạch cầu, mỗi loại một việc. Bạch cầu trung tính đông nhất và thường tới chỗ bị nhiễm khuẩn rất sớm. Một số loại khác làm ra kháng thể hoặc ghi nhớ mầm bệnh đã gặp. Bạch cầu có thể rời mạch máu để vào chỗ cơ thể cần.

## Ví dụ

Bạn bị xước đầu gối, quanh vết xước hơi đỏ và sưng. Đó là lúc bạch cầu đang kéo tới làm việc.
`,
            infobox: { 'Cách gọi khác': 'tế bào bạch cầu' },
        },
        en: {
            title: 'White blood cell',
            summary: 'White blood cells are blood cells that help the body fight bacteria and viruses and clear away damaged cells.',
            body: `There are several kinds, each with its own job. Neutrophils are the most common and usually reach an infected spot very early. Others make antibodies or remember germs they have met. White blood cells can leave the blood vessels to go where they are needed.

## Example

You scrape your knee and the skin around it turns a little red and swollen. White blood cells are arriving to do their work.
`,
            infobox: { 'Also called': 'leukocyte, white cell' },
        },
    },
    gameIds: ['g9k-immune-team', 'g9k-cell-patrol'],
    related: ['life/immune-system', 'glossary/antibody', 'glossary/bacteria', 'glossary/virus', 'glossary/red-blood-cell'],
    newsSlugs: ['immune-team-guide', 'cell-patrol-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e: 18.4 Leukocytes and Platelets', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-4-leukocytes-and-platelets', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
