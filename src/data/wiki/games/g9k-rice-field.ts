import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-rice-field',
    text: {
        vi: {
            title: 'Chip Chăm Ruộng Lúa',
            summary: 'Chip Chăm Ruộng Lúa là game nuôi một khóm lúa qua 120 ngày: cân rễ, thân, lá, chỉnh mực nước, đọc màu lá rồi gặt giống cho vụ sau.',
            body: `Chip Chăm Ruộng Lúa là game nuôi một khóm lúa từ hạt nảy mầm tới bông chín. Lá làm ra đường, và bạn dùng đường để nuôi rễ, thân, lá, rồi tới nhánh và bông. Một vụ dài 120 ngày trong game, đi qua sáu giai đoạn.

## Cách chơi

Chạm vào cây lúa để lá làm ra đường. Trên máy tính, phím cách làm thay một lần chạm.

- Tab "Cây lúa": nuôi rễ, thân, lá. Nhánh mở ở giai đoạn cây mạ, bông mở lúc làm đòng.
- Hai nút giọt nước bên phải: thêm hoặc bớt nước cho ruộng. Vùng xanh trên ống là mức hợp với giai đoạn hiện tại.
- Ba nút Đạm, Lân, Kali: khi lá đổi màu, bạn đoán cây đang thiếu chất gì rồi bón chất đó.
- Tab "Hormone" và "Dụng cụ": giúp cây khoẻ hơn hoặc đỡ việc cho bạn.
- Tab "Gặt": khi lúa chín, bạn gặt và giữ hạt giống. Đủ hạt giống thì trồng được ở vùng khác.

Các yêu cầu của một vụ cho tổng cộng 30 sao.

## Mẹo cho người mới

- **Nuôi phần đang ghi "yếu".** Rễ, thân, lá nối nhau thành chuỗi, phần yếu nhất quyết định tốc độ. Phần nào ghi "Chưa tăng" thì khoan nuôi vội.
- **Liếc ống nước thường xuyên.** Nước cạn dần. Nằm trong vùng xanh thì cây làm được gấp rưỡi so với lúc lệch.
- **Lúa chín thì rút nước.** Mỗi giai đoạn cần một mức khác. Lúc làm đòng và trổ bông cần ngập nông, tới lúc chín thì ruộng khô dần.
- **Nhìn lá rồi mới bón.** Lá già vàng dần là thiếu đạm. Cây lùn, lá xanh sẫm là thiếu lân. Mép lá già cháy nâu là thiếu kali. Bón đạm khi đất đang dư thì cây dễ ngả.

## Học được gì

Bạn thấy cây cần cả rễ, thân và lá cùng khoẻ, và mực nước ruộng phải đổi theo tuổi lúa. Bạn cũng tập đọc dấu hiệu thiếu khoáng trên lá. Lượng đường và các mức nhân lên là luật của game, không phải số đo ngoài đồng.

## Dành cho ai

Bạn thích trồng cây, người từng lớn lên bên ruộng lúa, và ai muốn biết hạt gạo đã đi qua những gì. Chơi thong thả được, vì cây không bao giờ chết.

## Câu hỏi thường gặp

**Đoán sai chất đang thiếu thì sao?** Không mất gì. Cây vẫn lớn nhưng chậm hơn, cho tới khi bạn bón đúng.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Một vụ lúa, 120 ngày trong game', 'Điểm': '0–30 sao mỗi vụ' },
        },
        en: {
            title: 'Chip and the Rice Field',
            summary: 'Chip and the Rice Field: raise a rice plant for 120 days, balance roots, stem and leaves, set the water, read the leaves and save seed.',
            body: `Chip and the Rice Field is a growing game that follows one rice plant from sprouting seed to ripe grain. The leaves make sugar, and you spend it on roots, stem and leaves, then on tillers and panicles. A crop lasts 120 in-game days and passes through six stages.

## How to play

Tap the rice plant so its leaves make sugar. On a computer, the space bar does the same as a tap.

- "Plant" tab: grow roots, stem and leaves. Tillers open at the seedling stage, panicles at booting.
- The two water-drop buttons on the right: add or drain water. The green zone on the tube is the right level for the current stage.
- Nitrogen, Phosphorus and Potassium buttons: when the leaves change colour, work out what the plant lacks and give it that.
- "Hormone" and "Tools" tabs: make the plant stronger or save you some work.
- "Harvest" tab: when the rice is ripe, harvest it and keep the seeds. Enough seeds let you plant in other regions.

The tasks of one crop are worth 30 stars in all.

## Tips for new players

- **Grow the part marked "weak".** Roots, stem and leaves form a chain, and the weakest sets the pace. If a part says "No gain yet", leave it for now.
- **Glance at the water tube often.** The field slowly dries. Inside the green zone the plant makes half as much again as outside it.
- **Drain the field when the rice ripens.** Each stage wants a different level: shallow water at booting and flowering, then a drying field at the end.
- **Look at the leaves before you feed.** Old leaves turning yellow means too little nitrogen. A short plant with dark green leaves lacks phosphorus. Brown edges on old leaves point to potassium. Extra nitrogen when the soil has plenty makes the plants fall over more easily.

## What you can learn

You see that a plant needs roots, stem and leaves to be strong together, and that the water level has to change as rice grows. You also practise reading signs of missing minerals. Sugar amounts and multipliers are game rules, not field measurements.

## Who is it for?

People who like growing things, anyone who grew up near rice fields, and those curious about what a grain of rice goes through. You can take your time, because the plant never dies.

## Common questions

**What if I pick the wrong mineral?** You lose nothing. The plant keeps growing, only slower, until you find the right one.
`,
            infobox: { Modes: '1 player', 'One round': 'One crop, 120 in-game days', Score: '0–30 stars per crop' },
        },
    },
    gameIds: ['g9k-rice-field'],
    newsSlugs: ['rice-field-guide'],
    related: ['life/photosynthesis', 'games/g9k-leaf-cell'],
    sources: [
        { title: 'Every drop counts, Rice Today, IRRI', url: 'https://ricetoday.irri.org/every-drop-counts/', accessed: '2026-12-22' },
        { title: 'Nitrogen in plants, Cornell University, Certified Crop Adviser study resources', url: 'https://nrcca.cals.cornell.edu/nutrient/CA1/CA0104.php', accessed: '2026-12-22' },
        { title: 'Optimized nitrogen management enhances lodging resistance of rice and its morpho-anatomical, mechanical, and molecular mechanisms. PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6937289/', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
