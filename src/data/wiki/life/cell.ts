import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'cell',
    text: {
        vi: {
            title: 'Tế bào',
            summary: 'Tế bào là đơn vị sống nhỏ nhất. Cây, thú, nấm hay vi khuẩn đều làm từ tế bào: có loài chỉ một, có loài hàng nghìn tỉ.',
            body: `Mọi sinh vật đều làm từ tế bào. Một con vi khuẩn chỉ có một tế bào và sống trọn đời như thế. Cơ thể bạn thì có hàng nghìn tỉ tế bào cùng làm việc.

## Ba ý chính

Các nhà khoa học gọi ba ý này là học thuyết tế bào:

- Mọi sinh vật có một hoặc nhiều tế bào.
- Tế bào là đơn vị cơ bản của sự sống.
- Tế bào mới sinh ra từ tế bào có sẵn.

## Hai kiểu tế bào

| | Nhân sơ | Nhân thực |
| --- | --- | --- |
| Có nhân bao quanh DNA | Không | Có |
| Cỡ thường gặp | 0,1–5 micromet | 10–100 micromet |
| Ví dụ | Vi khuẩn | Cây, nấm, thú, trùng giày |

Một micromet là một phần nghìn của milimet. Xếp 100 tế bào rộng 10 micromet thành hàng mới dài bằng 1 milimet.

## Bên trong một tế bào lá

- **Nhân** giữ DNA, tức bản hướng dẫn của tế bào.
- **Ribosome** nối các amino acid thành protein.
- **Lục lạp** bắt ánh sáng để làm đường.
- **Ty thể** lấy năng lượng từ đường để tạo ATP.
- **Màng sinh chất** chọn thứ được vào và ra.

Tế bào động vật không có lục lạp và không có thành tế bào cứng.

## Ai nhìn thấy đầu tiên?

Năm 1665, Robert Hooke soi một lát nút bần và thấy những ô nhỏ. Ông gọi chúng là "cell", nghĩa là căn phòng nhỏ. Thật ra ông thấy phần vách còn lại của tế bào đã chết.

## Gặp tế bào trong game

Ở Chip Thăm Tế Bào Lá, bạn xây một tế bào lá từ bên trong rồi tự tay chia nó làm hai. Ở Chip Soi Giọt Nước Màu, phần lớn cư dân chỉ có đúng một tế bào.
`,
            infobox: {
                'Loại': 'Đơn vị cơ bản của sự sống',
                'Hai nhóm lớn': 'Nhân sơ và nhân thực',
                'Cỡ tế bào nhân sơ': 'Khoảng 0,1–5 micromet',
                'Cỡ tế bào nhân thực': 'Khoảng 10–100 micromet',
                'Đặt tên': 'Robert Hooke, 1665',
            },
        },
        en: {
            title: 'Cell',
            summary: 'A cell is the smallest unit of life. Plants, animals, fungi and bacteria are all made of cells: some have one, some have trillions.',
            body: `Every living thing is made of cells. A bacterium is a single cell and lives its whole life that way. Your body has trillions of cells working together.

## Three big ideas

Scientists call these three ideas the cell theory:

- All living things have one or more cells.
- The cell is the basic unit of life.
- New cells come from cells that already exist.

## Two kinds of cell

| | Prokaryotic | Eukaryotic |
| --- | --- | --- |
| Nucleus around the DNA | No | Yes |
| Usual size | 0.1–5 micrometres | 10–100 micrometres |
| Examples | Bacteria | Plants, fungi, animals, Paramecium |

A micrometre is one thousandth of a millimetre. Line up 100 cells, each 10 micrometres wide, and the row is only 1 millimetre long.

## Inside a leaf cell

- **The nucleus** keeps the DNA, the cell's set of instructions.
- **Ribosomes** join amino acids into proteins.
- **Chloroplasts** catch light to make sugar.
- **Mitochondria** use the energy in sugar to make ATP.
- **The cell membrane** controls what gets in and out.

Animal cells have no chloroplasts and no stiff cell wall.

## Who saw cells first?

In 1665 Robert Hooke looked at a thin slice of cork and saw little boxes. He called them "cells", meaning small rooms. What he saw were the walls left behind by cells that had already died.

## Cells in our games

In Chip Visits a Leaf Cell you build a leaf cell from the inside, then divide it in two by hand. In Chip and the Colorful Drop, most of the residents are just one cell each.
`,
            infobox: {
                Type: 'Basic unit of life',
                'Two main groups': 'Prokaryotic and eukaryotic',
                'Prokaryotic size': 'About 0.1–5 micrometres',
                'Eukaryotic size': 'About 10–100 micrometres',
                'Named by': 'Robert Hooke, 1665',
            },
        },
    },
    gameIds: ['g9k-leaf-cell', 'g9k-pond-drop'],
    related: ['life/photosynthesis', 'life/mitochondrion', 'life/bacteria', 'life/virus', 'glossary/cell', 'glossary/ribosome'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'OpenStax Biology 2e, 4.2 Prokaryotic Cells', url: 'https://openstax.org/books/biology-2e/pages/4-2-prokaryotic-cells', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, Chapter 4 Summary', url: 'https://openstax.org/books/biology-2e/pages/4-chapter-summary', accessed: '2026-12-24' },
        { title: 'National Geographic Education, History of the Cell', url: 'https://education.nationalgeographic.org/resource/history-cell-discovering-cell/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
