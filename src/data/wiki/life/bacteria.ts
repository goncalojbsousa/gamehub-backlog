import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'bacteria',
    text: {
        vi: {
            title: 'Vi khuẩn',
            summary: 'Vi khuẩn là sinh vật chỉ có một tế bào, không có nhân. Chúng sống khắp nơi, và phần lớn không gây hại cho con người.',
            body: `Vi khuẩn có trong đất, trong ao, trên da và trong ruột bạn. Mỗi con là một tế bào trọn vẹn, tự ăn, tự lớn và tự sinh sản.

## Nhiều hình dáng

- **Hình cầu**, như tụ cầu vàng, hay dính nhau thành chùm nho.
- **Hình que**, như *E. coli*.
- **Hình cong hoặc xoắn**, như *H. pylori*.

## Một thành hai

Phần lớn vi khuẩn sinh sản bằng cách phân đôi. Tế bào lớn lên, chép lại DNA, thắt ở giữa rồi tách làm hai. Trong phòng thí nghiệm, lúc đủ thức ăn, *E. coli* chỉ cần khoảng 20 phút. Ngoài tự nhiên thì chậm hơn nhiều.

## Bạn hay thù?

Đa số vi khuẩn không làm hại ta, và nhiều loài rất có ích:

- Vi khuẩn lactic biến sữa thành sữa chua.
- Vi khuẩn ở ruột già lên men chất xơ mà ta không tự tiêu hoá được.
- Vi khuẩn trong nốt sần của cây đậu lấy nitơ từ không khí cho cây.
- Cùng với nấm, vi khuẩn phân huỷ lá mục.

Một số ít loài gây bệnh. Rửa tay bằng xà phòng và ăn thức ăn nấu chín là hai cách đơn giản để tránh chúng. Khi thấy không khoẻ, bạn hãy hỏi bác sĩ hoặc người lớn.

## Vi khuẩn không phải virus

Vi khuẩn là tế bào, tự sống được. Virus thì không phải tế bào và phải nhờ tế bào khác mới nhân lên được.

## Gặp vi khuẩn trong game

Chip Soi Giọt Nước Màu cho bạn nuôi vi khuẩn phân huỷ và vi khuẩn lam. Chip Du Lịch Trong Bụng có đội vi khuẩn có lợi. Chip Và Đội Bạch Cầu cùng Chip Khám Phá Cơ Thể kể về các loài gây bệnh.
`,
            infobox: {
                'Loại': 'Sinh vật đơn bào, nhân sơ',
                'Miền': 'Vi khuẩn (Bacteria)',
                'Cỡ thường gặp': 'Khoảng 0,1–5 micromet',
                'Sinh sản': 'Phân đôi',
                'Nơi sống': 'Đất, nước, không khí, trên và trong sinh vật khác',
            },
        },
        en: {
            title: 'Bacteria',
            summary: 'Bacteria are living things made of a single cell with no nucleus. They live almost everywhere, and most of them do us no harm.',
            body: `There are bacteria in soil, in ponds, on your skin and in your gut. Each one is a complete cell that feeds, grows and reproduces on its own.

## Many shapes

- **Round**, such as *Staphylococcus aureus*, which often clumps like a bunch of grapes.
- **Rod-shaped**, such as *E. coli*.
- **Curved or spiral**, such as *H. pylori*.

## One becomes two

Most bacteria reproduce by splitting. The cell grows, copies its DNA, pinches in the middle and parts. In the lab, with plenty of food, *E. coli* needs only about 20 minutes. In nature it is much slower.

## Friend or foe?

Most bacteria do not harm us, and many are very useful:

- Lactic acid bacteria turn milk into yoghurt.
- Bacteria in the large intestine ferment fibre that we cannot digest ourselves.
- Bacteria in the root nodules of pea plants take nitrogen from the air for the plant.
- Together with fungi, bacteria break down dead leaves.

A small number cause illness. Washing your hands with soap and eating well-cooked food are two simple ways to avoid them. If you feel unwell, ask a doctor or a grown-up.

## Bacteria are not viruses

A bacterium is a cell and can live on its own. A virus is not a cell, and it needs someone else's cell to multiply.

## Bacteria in our games

In Chip and the Colorful Drop you raise decomposer bacteria and cyanobacteria. Chip's Tummy Trip has a team of helpful ones. Chip and the White Cell Team and Chip Explores the Body introduce some that cause illness.
`,
            infobox: {
                Type: 'Single-celled, prokaryotic organisms',
                Domain: 'Bacteria',
                'Usual size': 'About 0.1–5 micrometres',
                Reproduction: 'Splitting in two',
                Habitat: 'Soil, water, air, on and in other living things',
            },
        },
    },
    gameIds: ['g9k-pond-drop', 'g9k-meal-journey', 'g9k-immune-team', 'g9k-chip-runner'],
    related: ['life/escherichia-coli', 'life/helicobacter-pylori', 'life/virus', 'life/cell', 'life/immune-system', 'glossary/bacteria'],
    newsSlugs: ['pond-drop-guide', 'immune-team-guide'],
    sources: [
        { title: 'OpenStax Microbiology, 1.3 Types of Microorganisms', url: 'https://openstax.org/books/microbiology/pages/1-3-types-of-microorganisms', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, 22.2 Structure of Prokaryotes: Bacteria and Archaea', url: 'https://openstax.org/books/biology-2e/pages/22-2-structure-of-prokaryotes-bacteria-and-archaea', accessed: '2026-12-24' },
        { title: 'OpenStax Microbiology, 9.1 How Microbes Grow', url: 'https://openstax.org/books/microbiology/pages/9-1-how-microbes-grow', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
