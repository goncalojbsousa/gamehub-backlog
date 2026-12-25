import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'polymer',
    text: {
        vi: {
            title: 'Polymer',
            summary: 'Polymer là phân tử rất dài, gồm nhiều mắt xích nhỏ giống nhau hoặc gần giống nhau nối lại.',
            body: `Mỗi mắt xích gọi là monomer. Có polymer do thiên nhiên làm ra, như tinh bột, tơ tằm và cao su; có polymer do con người làm, như nhựa và nylon. Mắt xích và cách nối khác nhau thì vật liệu mềm, dai hay cứng cũng khác.

## Ví dụ

Nối hàng nghìn phân tử ethylene với nhau, ta được polyethylene (PE), loại nhựa dùng làm nhiều túi và chai.
`,
            infobox: { 'Cách gọi khác': 'polime' },
        },
        en: {
            title: 'Polymer',
            summary: 'A polymer is a very long molecule made of many small links that are the same or nearly the same.',
            body: `Each link is called a monomer. Nature makes some polymers, such as starch, silk and rubber, and people make others, such as plastics and nylon. Different links joined in different ways give materials that are soft, stretchy or hard.

## Example

Join thousands of ethylene molecules and you get polyethylene (PE), the plastic used for many bags and bottles.
`,
        },
    },
    gameIds: ['g9k-carbon-chain'],
    related: ['chemistry/polymer', 'glossary/molecule', 'glossary/protein', 'glossary/chemical-bond'],
    newsSlugs: ['carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Biology 2e: 3.1 Synthesis of Biological Macromolecules', url: 'https://openstax.org/books/biology-2e/pages/3-1-synthesis-of-biological-macromolecules', accessed: '2026-12-24' },
        { title: 'Science History Institute: Science of Plastics', url: 'https://www.sciencehistory.org/education/classroom-activities/role-playing-games/case-of-plastics/science-of-plastics/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
