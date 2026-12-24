import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'valence',
    text: {
        vi: {
            title: 'Hoá trị',
            summary: 'Hoá trị cho biết một nguyên tử thường tạo được bao nhiêu liên kết với các nguyên tử khác.',
            body: `Hãy tưởng tượng mỗi nguyên tử có một số “bàn tay” để nắm: hydrogen có một, oxygen có hai, nitrogen thường có ba, carbon có bốn. Phân tử bền khi mọi bàn tay đều được nắm. Một số nguyên tố, như sắt, có thể có nhiều hoá trị.

## Ví dụ

Carbon có bốn tay, hydrogen có một tay. Vì vậy một carbon nắm được bốn hydrogen, tạo thành khí methane (CH₄).
`,
            infobox: { 'Cách gọi khác': 'hóa trị' },
        },
        en: {
            title: 'Valence',
            summary: 'Valence tells you how many bonds an atom usually forms with other atoms.',
            body: `Imagine that each atom has a number of “hands” to hold: hydrogen has one, oxygen two, nitrogen usually three and carbon four. A molecule is stable when every hand is held. Some elements, such as iron, can have more than one valence.

## Example

Carbon has four hands and hydrogen has one. So one carbon can hold four hydrogens, which makes methane (CH₄).
`,
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-carbon-chain'],
    related: ['glossary/chemical-bond', 'glossary/atom', 'glossary/molecule'],
    newsSlugs: ['molecule-lab-guide', 'carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 7.2 Covalent Bonding', url: 'https://openstax.org/books/chemistry-2e/pages/7-2-covalent-bonding', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
