import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'protein',
    text: {
        vi: {
            title: 'Protein',
            summary: 'Protein, hay chất đạm, là những phân tử lớn làm phần lớn công việc trong tế bào và xây nên cơ thể.',
            body: `Mỗi protein là một chuỗi dài gồm nhiều amino acid, rồi cuộn gấp lại thành một hình riêng. Hình đó quyết định protein làm được việc gì. Thịt, cá, trứng, sữa và các loại đậu là những món giàu chất đạm.

## Ví dụ

Tóc và móng tay của bạn được làm chủ yếu từ một loại protein tên là keratin.
`,
            infobox: { 'Cách gọi khác': 'chất đạm' },
        },
        en: {
            title: 'Protein',
            summary: 'Proteins are large molecules that do most of the work in a cell and help build the body.',
            body: `Each protein is a long chain of amino acids that folds up into its own shape. That shape decides what the protein can do. Meat, fish, eggs, milk and beans are foods rich in protein.

## Example

Your hair and fingernails are made mostly of a protein called keratin.
`,
            infobox: { 'Also called': 'proteins' },
        },
    },
    gameIds: ['g9k-gap-chuoi'],
    related: ['glossary/ribosome', 'glossary/enzyme', 'glossary/gene', 'glossary/polymer'],
    newsSlugs: ['chain-fold-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Protein', url: 'https://www.genome.gov/genetics-glossary/Protein', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
