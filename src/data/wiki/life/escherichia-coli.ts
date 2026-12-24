import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'escherichia-coli',
    text: {
        vi: {
            title: 'Vi khuẩn E. coli',
            summary: 'E. coli (Escherichia coli) là vi khuẩn hình que sống trong ruột người và thú. Phần lớn chủng vô hại, một số ít gây bệnh.',
            body: `Ngay lúc này, trong ruột bạn có rất nhiều *E. coli*. Đừng lo: phần lớn chúng là hàng xóm hiền lành.

## Nhỏ mà bơi giỏi

*E. coli* có hình que, dài khoảng 1–2 micromet. Xếp chừng 500 tới 1.000 con nối đuôi nhau mới dài bằng 1 milimet. Nhiều chủng có roi quanh thân để bơi: chúng bơi thẳng một đoạn, xoay người đổi hướng rồi bơi tiếp.

## Hiền hay dữ là tuỳ chủng

Cùng một loài nhưng có rất nhiều chủng, tức là các dòng hơi khác nhau.

- **Phần lớn** sống yên trong ruột.
- **Một số ít** gây đau bụng, tiêu chảy khi theo thức ăn, nước uống vào người.
- **Một số chủng khác** bám được vào đường tiết niệu nhờ những sợi lông rất nhỏ. Dòng nước tiểu cuốn đi phần lớn vi khuẩn, nhưng con bám chặt thì ở lại được.

## Phòng tránh

Rửa tay sau khi đi vệ sinh và trước khi ăn, ăn thịt nấu chín kỹ, rửa sạch rau quả. Nếu bạn đau bụng nhiều, sốt hay thấy rát khi đi tiểu, hãy hỏi bác sĩ hoặc người lớn.

## Ngôi sao phòng thí nghiệm

*E. coli* lớn nhanh và dễ nuôi, nên các nhà khoa học dùng nó để tìm hiểu DNA và cách tế bào làm việc. Nhiều điều ta biết về sự sống bắt đầu từ vi khuẩn nhỏ bé này.

## Gặp E. coli trong game

Bạn gặp *E. coli* ở màn thận trong Chip Và Đội Bạch Cầu, Chip Và Xe Tăng Tí Hon và Chip Khám Phá Cơ Thể.
`,
            infobox: {
                'Tên khoa học': 'Escherichia coli',
                'Giới hoặc miền': 'Miền Vi khuẩn (Bacteria)',
                'Hình dáng': 'Hình que',
                'Kích thước': 'Dài khoảng 1–2 micromet, rộng khoảng 0,5 micromet',
                'Nơi sống': 'Ruột người và động vật máu nóng',
            },
        },
        en: {
            title: 'E. coli',
            summary: 'E. coli (Escherichia coli) is a rod-shaped bacterium living in the gut of people and animals. Most strains are harmless; a few are not.',
            body: `Right now there is plenty of *E. coli* in your gut. Don't worry: most of it makes a quiet neighbour.

## Small but a good swimmer

*E. coli* is a rod about 1–2 micrometres long. It takes 500 to 1,000 of them, end to end, to cover 1 millimetre. Many strains have whip-like flagella around the body: they swim straight for a while, tumble to a new direction and swim on.

## It depends on the strain

One species, many strains, which are slightly different family lines.

- **Most** live peacefully in the gut.
- **A few** cause stomach ache and diarrhoea when they arrive in food or water.
- **Some others** can cling to the urinary tract with very fine hairs. The flow of urine washes most bacteria away, but the ones that hold tight can stay.

## Staying safe

Wash your hands after using the toilet and before eating, eat meat that is well cooked, and rinse fruit and vegetables. If you have a bad stomach ache, a fever or a burning feeling when you pee, ask a doctor or a grown-up.

## A star of the lab

*E. coli* grows fast and is easy to keep, so scientists use it to study DNA and how cells work. Much of what we know about life began with this tiny bacterium.

## E. coli in our games

You meet *E. coli* in the kidney levels of Chip and the White Cell Team, Chip and the Tiny Tank and Chip Explores the Body.
`,
            infobox: {
                'Scientific name': 'Escherichia coli',
                'Kingdom or domain': 'Domain Bacteria',
                Shape: 'Rod',
                Size: 'About 1–2 micrometres long and 0.5 micrometres wide',
                Habitat: 'Gut of people and warm-blooded animals',
            },
        },
    },
    gameIds: ['g9k-immune-team', 'g9k-organ-tank', 'g9k-chip-runner'],
    related: ['life/bacteria', 'life/helicobacter-pylori', 'life/immune-system', 'life/digestive-system'],
    newsSlugs: ['immune-team-guide', 'organ-tank-guide'],
    sources: [
        { title: 'StatPearls (NCBI Bookshelf), Escherichia coli Infection', url: 'https://www.ncbi.nlm.nih.gov/books/NBK564298/', accessed: '2026-12-24' },
        { title: 'Growth and Maintenance of Escherichia coli Laboratory Strains', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8006063/', accessed: '2026-12-24' },
        { title: 'Invasion of Host Cells and Tissues by Uropathogenic Bacteria', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5244466', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
