import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'photosynthesis',
    text: {
        vi: {
            title: 'Quang hợp và lục lạp',
            summary: 'Quang hợp là cách cây, tảo và vi khuẩn lam dùng ánh sáng để biến nước và khí CO₂ thành đường, đồng thời nhả ra oxygen.',
            body: `Cây không ăn cơm. Cây tự làm ra đường từ nước, khí carbon dioxide và ánh sáng. Việc đó gọi là quang hợp.

## Lục lạp: căn bếp màu xanh

Ở cây và tảo, quang hợp diễn ra trong lục lạp. Bên trong có những túi dẹt xếp chồng như chồng đĩa, gọi là thylakoid. Phần dịch quanh chúng gọi là stroma. Lá có màu xanh nhờ diệp lục nằm trên các túi dẹt này.

## Hai chặng

1. **Chặng cần ánh sáng, ở thylakoid.** Ánh sáng giúp tách nước. Oxygen bay ra, còn năng lượng được cất vào ATP và NADPH.
2. **Chu trình Calvin, ở stroma.** Tế bào dùng ATP và NADPH để gắn CO₂ thành những mảnh nhỏ, từ đó làm ra đường. Enzyme Rubisco lo bước gắn CO₂.

Phương trình 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ chỉ là bản tóm tắt. Ngoài đời có rất nhiều bước nhỏ ở giữa.

## Ban đêm thì sao?

Trời tối, chặng cần ánh sáng dừng lại. Cây dùng dần phần tinh bột đã cất từ ban ngày. Ở cây Arabidopsis, một loài cải nhỏ hay dùng trong phòng thí nghiệm, tới sáng thì khoảng 95% phần tinh bột ấy đã được dùng.

Cây cũng hô hấp suốt ngày đêm, kể cả khi đang quang hợp.

## Vì sao điều này quan trọng với ta?

Gạo, rau, quả đều bắt đầu từ đường do lá làm ra. Phần lớn oxygen trong không khí cũng đến từ quang hợp, qua rất nhiều triệu năm.

## Gặp quang hợp trong game

Chip Thăm Tế Bào Lá có ngày và đêm để bạn cất tinh bột cho kịp. Ở Chip Chăm Ruộng Lúa, lá khoẻ thì hạt mới chắc. Chip Ghép Phân Tử cho bạn cân bằng chính phương trình ở trên.
`,
            infobox: {
                'Loại': 'Quá trình trong tế bào',
                'Diễn ra ở': 'Lục lạp (ở cây và tảo)',
                'Cần có': 'Ánh sáng, nước, CO₂',
                'Tạo ra': 'Đường và O₂',
                'Phương trình gộp': '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
            },
        },
        en: {
            title: 'Photosynthesis and chloroplasts',
            summary: 'Photosynthesis is how plants, algae and cyanobacteria use light to turn water and CO₂ into sugar, releasing oxygen along the way.',
            body: `Plants do not eat dinner. They make their own sugar from water, carbon dioxide and light. That is photosynthesis.

## Chloroplasts: the green kitchen

In plants and algae, photosynthesis happens inside chloroplasts. Each one holds flat sacs stacked like plates, called thylakoids. The fluid around them is the stroma. Leaves look green because of the chlorophyll in those flat sacs.

## Two stages

1. **The light stage, in the thylakoids.** Light helps split water. Oxygen leaves, and the energy is stored in ATP and NADPH.
2. **The Calvin cycle, in the stroma.** The cell uses that ATP and NADPH to fix CO₂ into small pieces that are then built into sugar. The enzyme Rubisco handles the step that grabs CO₂.

The equation 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ is only a summary. In real life there are many small steps in between.

## What about night?

When it gets dark, the light stage stops. The plant lives on the starch it saved during the day. In Arabidopsis, a small cress used in many labs, about 95% of that starch has been used by dawn.

Plants also respire all day and all night, even while they photosynthesise.

## Why it matters to us

Rice, vegetables and fruit all begin as sugar made in leaves. Most of the oxygen in the air also comes from photosynthesis, built up over many millions of years.

## Photosynthesis in our games

Chip Visits a Leaf Cell has day and night, so you have to save starch in time. In Chip and the Rice Field, healthy leaves fill the grain. Chip Builds Molecules lets you balance the very equation above.
`,
            infobox: {
                Type: 'Process inside cells',
                Where: 'Chloroplasts (in plants and algae)',
                Needs: 'Light, water, CO₂',
                Makes: 'Sugar and O₂',
                'Overall equation': '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
            },
        },
    },
    gameIds: ['g9k-leaf-cell', 'g9k-rice-field', 'g9k-molecule-lab'],
    related: ['life/cell', 'life/mitochondrion', 'life/rice', 'chemistry/glucose', 'chemistry/carbon-dioxide', 'glossary/photosynthesis', 'glossary/chloroplast'],
    newsSlugs: ['leaf-cell-guide', 'rice-field-guide'],
    sources: [
        { title: 'OpenStax Biology, 8.1 Overview of Photosynthesis', url: 'https://openstax.org/books/biology/pages/8-1-overview-of-photosynthesis', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, 8.3 Using Light Energy to Make Organic Molecules', url: 'https://openstax.org/books/biology-2e/pages/8-3-using-light-energy-to-make-organic-molecules', accessed: '2026-12-24' },
        { title: 'Graf et al. 2010, Circadian control of carbohydrate availability for growth in Arabidopsis plants at night', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2889127/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
