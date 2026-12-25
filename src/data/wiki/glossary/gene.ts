import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'gene',
    text: {
        vi: {
            title: 'Gene',
            summary: 'Gene là một đoạn DNA mang chỉ dẫn cho cơ thể, được truyền từ cha mẹ sang con.',
            body: `Nhiều gene chỉ cách làm ra một loại protein. Con nhận một nửa số gene từ mẹ và một nửa từ cha, nên vừa giống vừa khác hai người. Nhiều đặc điểm như chiều cao còn phụ thuộc vào ăn uống, giấc ngủ và nơi sống.

## Ví dụ

Ông Mendel lai đậu hoa tím với đậu hoa trắng. Đời đầu toàn hoa tím, nhưng đời sau hoa trắng xuất hiện trở lại.
`,
            infobox: { 'Cách gọi khác': 'gen' },
        },
        en: {
            title: 'Gene',
            summary: 'A gene is a stretch of DNA that carries instructions for the body and is passed from parents to children.',
            body: `Many genes tell the cell how to make a protein. A child gets half of its genes from its mother and half from its father, so it is both like and unlike them. Many traits, such as height, also depend on food, sleep and where you live.

## Example

Gregor Mendel crossed purple-flowered peas with white-flowered ones. The first generation was all purple, but white flowers came back in the next.
`,
        },
    },
    gameIds: ['g9k-pea-garden'],
    related: ['life/gene', 'glossary/dna', 'glossary/protein', 'glossary/mutation'],
    newsSlugs: ['pea-garden-guide'],
    sources: [
        { title: 'NHGRI: A Brief Guide to Genomics', url: 'https://www.genome.gov/about-genomics/fact-sheets/A-Brief-Guide-to-Genomics', accessed: '2026-12-24' },
        { title: 'OpenStax Biology: 12.1 Mendel’s Experiments and the Laws of Probability', url: 'https://openstax.org/books/biology/pages/12-1-mendels-experiments-and-the-laws-of-probability', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
