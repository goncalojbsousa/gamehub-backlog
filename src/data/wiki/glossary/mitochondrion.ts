import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'mitochondrion',
    text: {
        vi: {
            title: 'Ty thể',
            summary: 'Ty thể là bộ phận trong tế bào chuyển năng lượng từ thức ăn thành dạng tế bào dùng được ngay.',
            body: `Dạng năng lượng đó tên là ATP, giống như viên pin nhỏ cho mọi việc trong tế bào. Ty thể dùng oxygen để làm việc này, nên ta cần hít thở. Cả tế bào động vật lẫn tế bào cây đều có ty thể.

## Ví dụ

Tế bào cơ tim đập suốt ngày đêm nên cần nhiều năng lượng, và chứa rất nhiều ty thể.
`,
            infobox: { 'Cách gọi khác': 'ti thể' },
        },
        en: {
            title: 'Mitochondrion',
            summary: 'A mitochondrion is a part of the cell that turns energy from food into a form the cell can use right away.',
            body: `That form is called ATP, a bit like a small battery for every job in the cell. Mitochondria use oxygen to do this, which is one reason we breathe. Both animal cells and plant cells have them. More than one are called mitochondria.

## Example

Heart muscle cells beat day and night and need a lot of energy, so they are packed with mitochondria.
`,
            infobox: { 'Also called': 'mitochondria' },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['life/mitochondrion', 'glossary/cell', 'glossary/chloroplast', 'glossary/red-blood-cell'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Mitochondria', url: 'https://www.genome.gov/genetics-glossary/Mitochondria', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
