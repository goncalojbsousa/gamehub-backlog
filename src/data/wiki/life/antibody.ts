import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'antibody',
    text: {
        vi: {
            title: 'Kháng thể',
            summary: 'Kháng thể là protein hình chữ Y do tế bào B tạo ra. Mỗi loại bám đúng một dấu hiệu, giúp bạch cầu nhận ra vi khuẩn và virus.',
            body: `Hãy tưởng tượng một miếng nhãn dán chỉ dính vào đúng một thứ. Kháng thể cũng gần như thế.

## Hai tay và một chân

Kháng thể có hình chữ Y.

- **Hai đầu tay** bám vào dấu hiệu lạ, gọi là kháng nguyên. Mỗi loại kháng thể hợp với một dấu hiệu, như ổ khoá và chìa.
- **Phần chân** là chỗ để đại thực bào và các bạn khác nắm lấy.

## Kháng thể giúp gì?

- Bám vào virus để virus khó vào tế bào.
- Dán nhãn lên vi khuẩn để đại thực bào nuốt dễ hơn.
- Gọi thêm nhóm protein trong máu tên là bổ thể tới giúp.

Kháng thể không tự làm vi khuẩn tan ngay. Nó đánh dấu, rồi cả đội làm phần còn lại.

## Năm lớp

| Lớp | Đặc điểm |
| --- | --- |
| IgG | Nhiều nhất trong máu, khoảng 80% kháng thể ở đó |
| IgA | Có trong nước mắt, nước bọt, lớp nhầy và sữa mẹ |
| IgM | Năm chữ Y ghép lại, thường xuất hiện đầu tiên |
| IgE | Rất ít trong máu, liên quan tới dị ứng |
| IgD | Chủ yếu nằm trên bề mặt tế bào B |

## Kháng thể và vắc xin

Vắc xin cho cơ thể xem trước một dấu hiệu của vi khuẩn hay virus. Nhờ vậy cơ thể có sẵn tế bào nhớ và làm kháng thể nhanh hơn. Muốn biết mình cần tiêm gì, bạn hãy hỏi bác sĩ hoặc người lớn.

## Gặp kháng thể trong game

Trong Chip Khám Phá Cơ Thể, bạn phóng kháng thể IgG, IgA và IgM. Trong Chip Và Đội Bạch Cầu, kháng thể dán nhãn để đại thực bào ăn nhanh thành chuỗi.
`,
            infobox: {
                'Loại': 'Protein',
                'Tên khác': 'Immunoglobulin (Ig)',
                'Hình dáng': 'Chữ Y',
                'Do đâu tạo ra': 'Tương bào, tức tế bào B đã trưởng thành',
                'Năm lớp': 'IgG, IgA, IgM, IgE, IgD',
            },
        },
        en: {
            title: 'Antibody',
            summary: 'An antibody is a Y-shaped protein made by B cells. Each kind sticks to one sign and helps white cells spot bacteria and viruses.',
            body: `Imagine a sticker that will stick to only one thing. An antibody is a bit like that.

## Two arms and a stem

An antibody is shaped like a Y.

- **The tips of the arms** hold on to a foreign sign, called an antigen. Each kind of antibody fits one sign, like a key in a lock.
- **The stem** is the handle that macrophages and other helpers grab.

## What do antibodies do?

- They cling to a virus so that it struggles to enter cells.
- They label bacteria so that macrophages swallow them more easily.
- They call in a group of blood proteins known as complement.

An antibody does not make bacteria vanish by itself. It marks them, and the rest of the team does the rest.

## Five classes

| Class | What is special |
| --- | --- |
| IgG | Most common in blood, about 80% of the antibody there |
| IgA | Found in tears, saliva, mucus and breast milk |
| IgM | Five Ys joined together, usually the first to appear |
| IgE | Very little in blood, linked to allergies |
| IgD | Mostly sits on the surface of B cells |

## Antibodies and vaccines

A vaccine shows the body one sign of a bacterium or virus in advance. The body then has memory cells ready and makes antibodies faster. To find out which vaccines you need, ask a doctor or a grown-up.

## Antibodies in our games

In Chip Explores the Body you launch IgG, IgA and IgM. In Chip and the White Cell Team, antibodies label bacteria so your macrophage can eat them in a quick chain.
`,
            infobox: {
                Type: 'Protein',
                'Also called': 'Immunoglobulin (Ig)',
                Shape: 'Letter Y',
                'Made by': 'Plasma cells, which are mature B cells',
                'Five classes': 'IgG, IgA, IgM, IgE, IgD',
            },
        },
    },
    gameIds: ['g9k-chip-runner', 'g9k-immune-team', 'g9k-cell-patrol'],
    related: ['life/immune-system', 'life/virus', 'life/bacteria', 'glossary/antibody', 'glossary/protein'],
    newsSlugs: ['immune-team-guide', 'chip-runner-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e, 21.4 B-lymphocytes and Antibodies', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/21-4-the-adaptive-immune-response-b-lymphocytes-and-antibodies', accessed: '2026-12-24' },
        { title: 'Janeway, Immunobiology (NCBI Bookshelf), The structure of a typical antibody molecule', url: 'https://www.ncbi.nlm.nih.gov/books/NBK27144/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
