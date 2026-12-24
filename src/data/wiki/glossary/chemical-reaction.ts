import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'chemical-reaction',
    text: {
        vi: {
            title: 'Phản ứng hoá học',
            summary: 'Phản ứng hoá học là quá trình các chất ban đầu biến thành chất mới, do nguyên tử được sắp xếp lại.',
            body: `Không có nguyên tử nào mất đi hay tự sinh ra, chúng chỉ đổi bạn để gắn với nhau. Dấu hiệu hay gặp là đổi màu, sủi bọt, toả nhiệt hoặc phát sáng. Nước đá tan thì không phải phản ứng hoá học, vì trước và sau vẫn là nước.

## Ví dụ

Đinh sắt để ngoài mưa lâu ngày bị gỉ nâu. Sắt đã kết hợp với oxygen và nước để thành chất mới.
`,
            infobox: { 'Cách gọi khác': 'phản ứng hóa học' },
        },
        en: {
            title: 'Chemical reaction',
            summary: 'A chemical reaction turns starting substances into new ones by rearranging their atoms.',
            body: `No atom disappears or appears from nowhere; they only change partners. Common signs are a new colour, bubbles, heat or light. Melting ice is not a chemical reaction, because it is water before and after.

## Example

An iron nail left in the rain slowly turns brown with rust. The iron has joined with oxygen and water to form a new substance.
`,
            infobox: { 'Also called': 'reaction' },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/chemical-reaction', 'glossary/molecule', 'glossary/enzyme'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e: 2.3 Chemical Reactions', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/2-3-chemical-reactions', accessed: '2026-12-24' },
        { title: 'Royal Society of Chemistry: Iron and sulfur reaction', url: 'https://edu.rsc.org/experiment/iron-and-sulfur-reaction/713.article', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
