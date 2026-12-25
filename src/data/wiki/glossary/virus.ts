import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'virus',
    text: {
        vi: {
            title: 'Virus',
            summary: 'Virus là hạt cực nhỏ mang vật chất di truyền, chỉ nhân lên được khi vào trong một tế bào sống.',
            body: `Virus không phải là tế bào và không tự ăn hay tự lớn lên. Nó gồm vật chất di truyền bọc trong một lớp vỏ protein, có loại thêm một lớp màng bên ngoài. Kháng sinh không có tác dụng với virus, nên phải nghe lời bác sĩ khi uống thuốc.

## Ví dụ

Cảm lạnh thường do virus gây ra. Rửa tay bằng xà phòng giúp bớt lây cho người khác.
`,
            infobox: { 'Cách gọi khác': 'vi rút, siêu vi' },
        },
        en: {
            title: 'Virus',
            summary: 'A virus is an extremely small particle carrying genetic material that can only multiply inside a living cell.',
            body: `A virus is not a cell, and it does not eat or grow by itself. It is genetic material wrapped in a protein coat, and some kinds have an extra outer membrane. Antibiotics do not work on viruses, so follow a doctor’s advice about medicine.

## Example

Colds are usually caused by viruses. Washing your hands with soap helps you pass them on less.
`,
        },
    },
    gameIds: ['g9k-cell-patrol'],
    related: ['life/virus', 'glossary/bacteria', 'glossary/antibody', 'glossary/white-blood-cell'],
    newsSlugs: ['cell-patrol-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Virus', url: 'https://www.genome.gov/genetics-glossary/Virus', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
