import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'cell',
    text: {
        vi: {
            title: 'Tế bào',
            summary: 'Tế bào là đơn vị nhỏ nhất của sự sống; mọi cây cối, con vật và cả bạn đều được làm từ tế bào.',
            body: `Phần lớn tế bào nhỏ tới mức phải dùng kính hiển vi mới thấy. Có sinh vật chỉ gồm một tế bào, như vi khuẩn, còn cơ thể người có hàng chục nghìn tỉ. Mỗi loại tế bào giữ một việc: tế bào cơ để co, tế bào thần kinh để truyền tin.

## Ví dụ

Bóc lớp vỏ mỏng của củ hành rồi soi kính hiển vi, bạn sẽ thấy các tế bào xếp cạnh nhau như những viên gạch.
`,
        },
        en: {
            title: 'Cell',
            summary: 'A cell is the smallest unit of life; every plant, every animal and you yourself are made of cells.',
            body: `Most cells are so small that you need a microscope to see them. Some living things, such as bacteria, are a single cell, while a human body has tens of trillions. Each kind has its own job: muscle cells contract, nerve cells pass on messages.

## Example

Peel the thin skin from a layer of onion and put it under a microscope: you will see cells lying side by side like bricks.
`,
            infobox: { 'Also called': 'living cell' },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['life/cell', 'glossary/chloroplast', 'glossary/mitochondrion', 'glossary/ribosome', 'glossary/bacteria'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'OpenStax Biology 2e: 4.3 Eukaryotic Cells', url: 'https://openstax.org/books/biology-2e/pages/4-3-eukaryotic-cells', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
