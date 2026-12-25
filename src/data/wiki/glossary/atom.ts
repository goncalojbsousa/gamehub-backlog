import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'atom',
    text: {
        vi: {
            title: 'Nguyên tử',
            summary: 'Nguyên tử là hạt nhỏ nhất của một nguyên tố hoá học, và là viên gạch xây nên mọi chất quanh ta.',
            body: `Ở giữa nguyên tử là hạt nhân, xung quanh là các electron. Mỗi nguyên tố như oxygen, sắt hay vàng có một loại nguyên tử riêng. Nguyên tử nhỏ tới mức hàng triệu hạt xếp thành hàng mới dài bằng một chấm nhỏ trên trang giấy.

## Ví dụ

Một chiếc nhẫn vàng nguyên chất chỉ gồm các nguyên tử vàng. Cắt nhỏ mãi, hạt cuối cùng vẫn còn là vàng chính là một nguyên tử vàng.
`,
        },
        en: {
            title: 'Atom',
            summary: 'An atom is the smallest particle of a chemical element, and the building block of everything around us.',
            body: `In the middle is the nucleus, with electrons around it. Every element, such as oxygen, iron or gold, has its own kind of atom. Atoms are so small that it takes millions of them in a row to stretch across a tiny dot on a page.

## Example

A ring of pure gold is made only of gold atoms. If you could keep cutting it, the last piece that is still gold would be a single gold atom.
`,
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/atom', 'glossary/molecule', 'glossary/chemical-bond', 'glossary/valence'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 1.2 Phases and Classification of Matter', url: 'https://openstax.org/books/chemistry-2e/pages/1-2-phases-and-classification-of-matter', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
