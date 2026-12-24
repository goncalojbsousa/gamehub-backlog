import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'molecule',
    text: {
        vi: {
            title: 'Phân tử',
            summary: 'Phân tử là một nhóm từ hai nguyên tử trở lên gắn chặt với nhau.',
            body: `Các nguyên tử trong phân tử có thể giống nhau, như khí oxygen (O₂), hoặc khác nhau, như nước (H₂O). Cách chúng gắn với nhau quyết định chất đó có mùi gì, tan hay không, cháy được hay không. Chỉ đổi một nguyên tử cũng có thể thành một chất khác hẳn.

## Ví dụ

Một phân tử nước có hai nguyên tử hydrogen và một nguyên tử oxygen, nên được viết là H₂O.
`,
        },
        en: {
            title: 'Molecule',
            summary: 'A molecule is a group of two or more atoms held firmly together.',
            body: `The atoms can be the same, as in oxygen gas (O₂), or different, as in water (H₂O). The way they are joined decides how a substance smells, whether it dissolves and whether it burns. Changing a single atom can give you a completely different substance.

## Example

A water molecule has two hydrogen atoms and one oxygen atom, so we write it as H₂O.
`,
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/molecule', 'glossary/atom', 'glossary/chemical-bond', 'glossary/polymer'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 1.2 Phases and Classification of Matter', url: 'https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
