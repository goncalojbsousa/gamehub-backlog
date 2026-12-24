import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'photosynthesis',
    text: {
        vi: {
            title: 'Quang hợp',
            summary: 'Quang hợp là cách cây xanh dùng ánh sáng để biến nước và carbon dioxide thành đường, đồng thời nhả ra oxygen.',
            body: `Cây không đi chợ, cũng không nấu cơm. Nó tự làm thức ăn ngay trong lá, nhờ ánh sáng. Quá trình đó gọi là quang hợp.

## Cây cần gì, làm ra gì?

| Cây lấy vào | Cây làm ra |
| --- | --- |
| Nước, hút từ rễ | Đường, để dùng và để dành |
| Carbon dioxide, từ không khí | Oxygen, nhả ra không khí |
| Năng lượng ánh sáng | |

## Chuyện xảy ra ở đâu?

Trong tế bào lá có những bộ phận nhỏ màu xanh gọi là **lục lạp**. Bên trong lục lạp có các túi dẹt, màng của chúng chứa **diệp lục**. Diệp lục là chất bắt ánh sáng.

Không khí ra vào lá qua những lỗ rất nhỏ gọi là **khí khổng**. Ở nhiều cây, khí khổng nằm chủ yếu ở mặt dưới lá, nhờ vậy lá đỡ mất nước. Ngày nóng và khô, cây có thể khép bớt các lỗ này lại.

## Hai chặng nối nhau

1. **Chặng cần ánh sáng:** năng lượng ánh sáng được dùng để tách nước. Oxygen sinh ra ở chặng này.
2. **Chặng làm đường:** cây dùng năng lượng vừa giữ được để gắn carbon dioxide thành đường.

Vậy oxygen mà cây nhả ra đến từ nước, không phải từ carbon dioxide.
`,
            infobox: { 'Xảy ra ở': 'Lục lạp', 'Chất bắt ánh sáng': 'Diệp lục', 'Lấy vào': 'Nước, carbon dioxide', 'Làm ra': 'Đường, oxygen' },
        },
        en: {
            title: 'Photosynthesis',
            summary: 'Photosynthesis is how green plants use light to turn water and carbon dioxide into sugar, giving off oxygen.',
            body: `Plants never go shopping and never cook. They make their own food inside their leaves, with the help of light. That is photosynthesis.

## What goes in, what comes out?

| The plant takes in | The plant makes |
| --- | --- |
| Water, from the roots | Sugar, to use now or store |
| Carbon dioxide, from the air | Oxygen, given off into the air |
| Energy from light | |

## Where does it happen?

Leaf cells hold small green parts called **chloroplasts**. Inside them are flat discs, and the skin of those discs holds **chlorophyll**, the substance that catches light.

Air moves in and out of the leaf through tiny openings called **stomata**. In many plants they sit mostly on the underside, so the leaf loses less water. On hot, dry days a plant can close them.

## Two stages, one after the other

1. **The stage that needs light:** light energy is used to split water. This is where the oxygen comes from.
2. **The sugar stage:** the plant spends the energy it has just stored to build carbon dioxide into sugar.

So the oxygen a plant gives off comes from water, not from carbon dioxide.
`,
            infobox: { 'Happens in': 'Chloroplasts', 'Catches the light': 'Chlorophyll', 'Takes in': 'Water, carbon dioxide', Makes: 'Sugar, oxygen' },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['chemistry/water-molecule'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'OpenStax, Biology 2e: 8.1 Overview of Photosynthesis', url: 'https://openstax.org/books/biology-2e/pages/8-1-overview-of-photosynthesis', accessed: '2026-12-24' },
        { title: 'Johnson, M. P. (2016): Photosynthesis, Essays in Biochemistry', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5264509/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
