import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'ribosome',
    text: {
        vi: {
            title: 'Ribosome',
            summary: 'Ribosome là cỗ máy tí hon trong tế bào, nối các mảnh nhỏ thành protein.',
            body: `Các mảnh nhỏ đó là amino acid. Ribosome đọc một bản chép từ gene, gọi là RNA thông tin, để biết nối mảnh nào trước, mảnh nào sau. Mọi tế bào sống đều có ribosome, kể cả vi khuẩn.

## Ví dụ

Hãy nghĩ tới một người xâu vòng theo tờ hướng dẫn: tờ giấy là RNA thông tin, hạt là amino acid, chuỗi vòng là protein.
`,
            infobox: { 'Cách gọi khác': 'ribôxôm' },
        },
        en: {
            title: 'Ribosome',
            summary: 'A ribosome is a tiny machine in the cell that joins small pieces together into a protein.',
            body: `The pieces are called amino acids. The ribosome reads a copy of a gene, known as messenger RNA, to learn which piece comes next. Every living cell has ribosomes, even bacteria.

## Example

Think of someone stringing beads from a pattern: the pattern is the messenger RNA, the beads are amino acids and the finished string is the protein.
`,
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['glossary/protein', 'glossary/cell', 'glossary/gene'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Ribosome', url: 'https://www.genome.gov/genetics-glossary/Ribosome', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
