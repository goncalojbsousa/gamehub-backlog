import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'chemical-bond',
    text: {
        vi: {
            title: 'Liên kết hoá học',
            summary: 'Liên kết hoá học là lực giữ các nguyên tử lại với nhau để tạo thành chất.',
            body: `Có nhiều kiểu liên kết. Trong liên kết cộng hoá trị, hai nguyên tử dùng chung electron. Chung một cặp là liên kết đơn, hai cặp là liên kết đôi, ba cặp là liên kết ba. Trong muối ăn thì khác: các hạt mang điện trái dấu hút nhau.

## Ví dụ

Trong khí oxygen, hai nguyên tử nối với nhau bằng liên kết đôi, viết là O=O.
`,
            infobox: { 'Cách gọi khác': 'liên kết giữa các nguyên tử' },
        },
        en: {
            title: 'Chemical bond',
            summary: 'A chemical bond is what holds atoms together to form a substance.',
            body: `There are several kinds. In a covalent bond, two atoms share electrons: one shared pair is a single bond, two pairs a double bond and three pairs a triple bond. Table salt is different: there, particles with opposite charges attract each other.

## Example

In oxygen gas, two atoms are joined by a double bond, written O=O.
`,
            infobox: { 'Also called': 'bond' },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-carbon-chain'],
    related: ['glossary/atom', 'glossary/molecule', 'glossary/valence'],
    newsSlugs: ['molecule-lab-guide', 'carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 7.2 Covalent Bonding', url: 'https://openstax.org/books/chemistry-2e/pages/7-2-covalent-bonding', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
