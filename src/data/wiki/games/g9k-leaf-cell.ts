import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-leaf-cell',
    text: {
        vi: {
            title: 'Chip Thăm Tế Bào Lá',
            summary: 'Chip Thăm Tế Bào Lá là game xây một tế bào lá từ bên trong: thêm lục lạp, ty thể, ribosome, tìm chỗ nghẽn rồi tự tay chia tế bào.',
            body: `Chip Thăm Tế Bào Lá là game xây dựng diễn ra bên trong một tế bào lá non. Tế bào làm việc như một dây chuyền: đường, ATP, protein, rồi gửi đi. Bạn dựng thêm bộ phận để dây chuyền chạy đều, cho tới khi tế bào đủ lớn để chia đôi.

## Cách chơi

Chạm vào tế bào để đưa chất vào và nhận protein. Trên máy tính, phím cách làm thay một lần chạm. Bạn dùng protein để dựng bộ phận mới.

- Tab "Bộ phận": lục lạp làm đường, ty thể tạo ATP, ribosome nối protein, bộ máy Golgi đóng gói và gửi đi.
- Tab "Enzyme": bộ phận nào đủ số lượng thì nâng cấp được để làm nhanh hơn hẳn.
- Phân tử sáng viền chờ ngoài màng: chạm vào để đưa CO₂, nước hoặc nitrate vào trong.
- Tab "Phân chia": khi đi hết ba chặng G1, S, G2, bạn tự tay chia tế bào qua bốn bước ngắn. Không tính giờ và không thể làm hỏng.

Mỗi yêu cầu làm xong cho 1 đến 4 sao, cả tế bào có 30 sao. Chia xong, lá có thêm tế bào mới, và đủ số thì mở những nơi sống khác.

## Mẹo cho người mới

- **Chỉ nới chỗ ghi "Nghẽn".** Dây chuyền nhanh bằng đúng bước hẹp nhất. Thêm vào bước đang rộng thì tốc độ không đổi.
- **Lo cho ban đêm từ lúc trời sáng.** Trong tối, lục lạp không làm đường, tế bào sống nhờ tinh bột đã cất. Thêm lục lạp ban ngày thì kho đầy hơn.
- **Cố tới mốc 10.** Chiếc thứ 10 của một bộ phận làm cả nhóm nhanh gấp đôi, và mở nâng cấp enzyme.
- **Thấy giá tăng nhanh thì nuôi không bào.** Tế bào càng chật, dựng thêm càng tốn. Không bào lớn lên thì có chỗ, giá bớt cao.

## Học được gì

Bạn làm quen với việc của từng bộ phận trong tế bào lá, và vì sao cây cần cất tinh bột cho đêm. Phần chia tế bào cho thấy nhiễm sắc thể xếp hàng rồi tách về hai phía. Game chỉ là mô hình đơn giản: ở đây mọi ATP đều dùng để làm protein, còn tế bào thật dùng ATP cho nhiều việc khác.

## Dành cho ai

Hợp với bạn đang học về tế bào, và với người thích tìm chỗ tắc trong một dây chuyền. Bạn nhỏ hơn có thể cứ theo thẻ yêu cầu mà chơi.

## Câu hỏi thường gặp

**Hết tinh bột thì tế bào có chết không?** Không. Tế bào chỉ làm chậm lại cho tới sáng.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Một tế bào, không tính giờ', 'Điểm': '0–30 sao mỗi tế bào' },
        },
        en: {
            title: 'Chip Visits a Leaf Cell',
            summary: 'Chip Visits a Leaf Cell is a building game inside a leaf: add chloroplasts, mitochondria and ribosomes, clear the bottleneck, then divide the cell.',
            body: `Chip Visits a Leaf Cell is a building game that takes place inside a young leaf cell. The cell works like a production line: sugar, ATP, protein, then shipping. You add parts to keep the line moving until the cell is big enough to split in two.

## How to play

Tap the cell to bring things in and earn protein. On a computer, the space bar does the same as a tap. Protein pays for new parts.

- "Parts" tab: chloroplasts make sugar, mitochondria make ATP, ribosomes join protein, and the Golgi packs and ships it.
- "Enzymes" tab: once you have enough of a part, you can upgrade it to work much faster.
- The glowing molecule outside the membrane: tap it to let in CO₂, water or nitrate.
- "Divide" tab: after the three phases G1, S and G2, you divide the cell by hand in four short steps. There is no timer and no way to spoil it.

Each finished task gives 1 to 4 stars, 30 in all for a cell. Dividing adds new cells to your leaf, and enough of them open other places to live.

## Tips for new players

- **Widen only the step marked "Stuck".** The line runs exactly as fast as its narrowest step. Adding to a wide one changes nothing.
- **Get ready for night while it is light.** In the dark, chloroplasts make no sugar and the cell lives on stored starch. More chloroplasts by day means a fuller store.
- **Push on to 10.** The tenth copy of a part doubles the speed of the whole group and unlocks its enzyme upgrade.
- **When prices climb, grow the vacuole.** The more crowded the cell, the more each part costs. A bigger vacuole makes room and brings prices down.

## What you can learn

You get to know what each part of a leaf cell does, and why a plant puts starch away for the night. Dividing the cell shows chromosomes lining up and then moving to opposite sides. It is only a simple model: here all ATP goes into making protein, while a real cell uses it for many other jobs.

## Who is it for?

Students meeting cells for the first time, and anyone who enjoys finding the slow spot in a production line. Younger players can simply follow the task card.

## Common questions

**Does the cell die if the starch runs out?** No. It just slows down until morning.
`,
            infobox: { Modes: '1 player', 'One round': 'One cell, no time limit', Score: '0–30 stars per cell' },
        },
    },
    gameIds: ['g9k-leaf-cell'],
    newsSlugs: ['leaf-cell-guide'],
    related: ['life/photosynthesis'],
    sources: [
        { title: 'The Cell Cycle, Biology 2e, OpenStax', url: 'https://openstax.org/books/biology-2e/pages/10-2-the-cell-cycle', accessed: '2026-12-22' },
        { title: 'Graf et al. (2010), Circadian control of carbohydrate availability for growth in Arabidopsis plants at night. PNAS', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2889127/', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
