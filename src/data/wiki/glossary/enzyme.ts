import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'enzyme',
    text: {
        vi: {
            title: 'Enzyme',
            summary: 'Enzyme là chất trong cơ thể sống giúp phản ứng hoá học xảy ra nhanh hơn mà bản thân không bị dùng hết.',
            body: `Phần lớn enzyme là protein. Mỗi loại thường chỉ hợp với một việc, giống như chìa khoá hợp với một ổ khoá. Cơ thể dùng enzyme để tiêu hoá thức ăn và làm rất nhiều việc khác.

## Ví dụ

Nhai cơm trắng thật lâu, bạn thấy có vị hơi ngọt. Đó là enzyme amylase trong nước bọt đang cắt tinh bột thành đường.
`,
            infobox: { 'Cách gọi khác': 'enzim' },
        },
        en: {
            title: 'Enzyme',
            summary: 'An enzyme is a substance in living things that speeds up a chemical reaction without being used up.',
            body: `Most enzymes are proteins. Each kind usually fits just one job, like a key that fits one lock. The body uses enzymes to digest food and for a great many other tasks.

## Example

Chew plain rice for a long time and it starts to taste slightly sweet. That is the enzyme amylase in your saliva cutting starch into sugar.
`,
        },
    },
    gameIds: ['g9k-meal-journey'],
    related: ['life/enzyme', 'life/digestive-system', 'glossary/protein', 'glossary/catalyst', 'glossary/chemical-reaction'],
    newsSlugs: ['meal-journey-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Enzyme', url: 'https://www.genome.gov/genetics-glossary/Enzyme', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
