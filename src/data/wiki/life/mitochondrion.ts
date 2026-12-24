import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'mitochondrion',
    text: {
        vi: {
            title: 'Ty thể',
            summary: 'Ty thể là bộ phận nhỏ trong tế bào, lấy năng lượng từ thức ăn để tạo ra ATP, "đồng tiền năng lượng" mà tế bào tiêu mỗi giây.',
            body: `Mỗi khi bạn chạy, nghĩ hay chớp mắt, tế bào phải tiêu năng lượng. Năng lượng đó nằm trong một phân tử nhỏ tên là ATP. Phần lớn ATP được làm ra ở ty thể.

## Ty thể làm việc thế nào?

Đường được cắt nhỏ trước ở bên ngoài. Các mảnh đi vào ty thể và được tháo tiếp từng bước, cuối cùng cần tới oxygen. Năng lượng lấy ra được dùng để bơm ion H⁺ qua lớp màng bên trong.

Khi H⁺ chảy ngược về, nó làm quay một cỗ máy tí hon tên là ATP synthase, giống như nước làm quay bánh xe. Mỗi vòng quay ghép thêm vài phân tử ATP.

## Một phân tử glucose cho bao nhiêu ATP?

Nhiều sách cũ ghi 36–38. Cách tính mới hơn cho khoảng 30–32. Con số thay đổi vì các nhà khoa học đo kỹ hơn, và vì màng của ty thể luôn rò rỉ đôi chút.

## DNA riêng

Ty thể có một vòng DNA nhỏ của riêng mình, nằm ngoài nhân tế bào. Ở người, ta nhận ty thể từ mẹ. Dù vậy, phần lớn protein của ty thể vẫn được viết trong DNA của nhân.

## Cây có ty thể không?

Có. Lục lạp làm ra đường, còn ty thể lấy năng lượng từ đường. Tế bào lá cần cả hai, và ty thể làm việc cả ban đêm.

## Gặp ty thể trong game

Trong Chip Thăm Tế Bào Lá, ATP là một mắt của dây chuyền Đường → ATP → Protein → Gửi đi. Khi chỗ đó nghẽn, bạn dựng thêm ty thể.
`,
            infobox: {
                'Loại': 'Bào quan',
                'Có ở': 'Phần lớn tế bào nhân thực: cây, thú, nấm',
                'Việc chính': 'Tạo ATP',
                'Điểm lạ': 'Có DNA riêng',
            },
        },
        en: {
            title: 'Mitochondrion',
            summary: 'A mitochondrion is a small part of the cell that uses the energy in food to make ATP, the "energy money" a cell spends every second.',
            body: `Every time you run, think or blink, your cells spend energy. That energy comes in a small molecule called ATP. Most of your ATP is made in mitochondria.

## How does it work?

Sugar is first cut into pieces outside. The pieces enter the mitochondrion and are taken apart step by step, and in the end oxygen is needed. The energy released is used to pump H⁺ ions across the inner membrane.

When the H⁺ flows back, it spins a tiny machine called ATP synthase, much as water turns a wheel. Each turn puts together a few more ATP molecules.

## How much ATP from one glucose?

Many older books say 36–38. Newer counts give about 30–32. The number changed because scientists measured more carefully, and because the membrane always leaks a little.

## DNA of its own

A mitochondrion has a small ring of DNA, separate from the nucleus. In humans, we get our mitochondria from our mothers. Even so, most mitochondrial proteins are written in the DNA of the nucleus.

## Do plants have mitochondria?

Yes. Chloroplasts make sugar, and mitochondria get the energy out of it. A leaf cell needs both, and its mitochondria keep working at night.

## Mitochondria in our games

In Chip Visits a Leaf Cell, ATP is one link in the chain Sugar → ATP → Protein → Shipping. When that link is the narrow one, you build more mitochondria.
`,
            infobox: {
                Type: 'Organelle',
                'Found in': 'Most eukaryotic cells: plants, animals, fungi',
                'Main job': 'Making ATP',
                'Odd fact': 'Has its own DNA',
            },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    related: ['life/cell', 'life/photosynthesis', 'chemistry/glucose', 'life/gene', 'glossary/mitochondrion'],
    newsSlugs: ['leaf-cell-guide'],
    sources: [
        { title: 'National Human Genome Research Institute (NIH), Mitochondria', url: 'https://www.genome.gov/genetics-glossary/Mitochondria', accessed: '2026-12-24' },
        { title: 'Mookerjee et al. 2017, Quantifying intracellular rates of glycolytic and oxidative ATP production', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5409486', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
