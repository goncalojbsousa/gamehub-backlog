import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'carbon-dioxide',
    text: {
        vi: {
            title: 'Carbon dioxide (CO₂)',
            summary: 'Carbon dioxide (CO₂) là khí không màu có trong hơi thở ra. Cây dùng nó để quang hợp, và nó giữ lại hơi ấm cho Trái Đất.',
            body: `Bạn thở ra carbon dioxide, còn cây hút nó vào. Bọt trong nước có ga cũng chính là khí này.

## Cấu tạo

Một nguyên tử carbon ở giữa nối với hai nguyên tử oxygen, mỗi bên một liên kết đôi. Ba nguyên tử nằm trên một đường thẳng.

## CO₂ đi vòng quanh

- **Cây, tảo** lấy CO₂ để quang hợp.
- **Người, thú, cây và vi khuẩn** hô hấp và trả CO₂ ra.
- **Biển** hoà tan một phần CO₂.
- **Đốt** than, dầu, khí và gỗ thải ra CO₂.

## Ít mà quan trọng

CO₂ chỉ chiếm khoảng 0,04% không khí. Lượng nhỏ ấy giữ bớt hơi ấm toả ra từ mặt đất. Nếu không có các khí như vậy, Trái Đất sẽ lạnh cóng.

Nhưng CO₂ đang tăng. Trước thời có nhà máy, không khí có khoảng 278 phần triệu. Năm 2025, con số trung bình là khoảng 426, chủ yếu do con người đốt nhiên liệu. Vì vậy Trái Đất đang ấm lên.

Đi bộ, đi xe đạp, trồng cây và tiết kiệm điện là những việc nhỏ có ích.

## Đá khô

Ở −78,5 °C, CO₂ rắn không tan thành nước mà chuyển thẳng thành khí. Người ta gọi nó là đá khô và dùng để giữ lạnh. Đá khô gây bỏng lạnh và làm phòng kín thiếu không khí, nên bạn không tự chạm vào hay chơi với nó.

## Nhận ra CO₂

Thổi CO₂ vào nước vôi trong thì nước hoá đục, vì tạo ra calcium carbonate, cùng chất với đá vôi: Ca(OH)₂ + CO₂ → CaCO₃ + H₂O. Đây là thí nghiệm có giáo viên hướng dẫn.

## Gặp CO₂ trong game

Bạn ghép CO₂ trong Chip Ghép Phân Tử và đưa nó vào tế bào trong Chip Thăm Tế Bào Lá.
`,
            infobox: {
                'Công thức': 'CO₂',
                'Loại': 'Hợp chất',
                'Thể ở nhiệt độ phòng': 'Khí, không màu',
                'Khối lượng phân tử': '44,01 g/mol',
                'Thể rắn': 'Đá khô, chuyển thẳng thành khí ở −78,5 °C',
                'Trong không khí': 'Khoảng 426 phần triệu, năm 2025',
            },
        },
        en: {
            title: 'Carbon dioxide (CO₂)',
            summary: 'Carbon dioxide (CO₂) is a colourless gas in the air we breathe out. Plants use it to make sugar, and it helps keep Earth warm.',
            body: `You breathe carbon dioxide out, and plants take it in. The bubbles in fizzy water are the same gas.

## Structure

One carbon atom in the middle is joined to two oxygen atoms, with a double bond on each side. All three atoms lie in a straight line.

## CO₂ goes round

- **Plants and algae** take in CO₂ for photosynthesis.
- **People, animals, plants and bacteria** respire and give it back.
- **The sea** dissolves some of it.
- **Burning** coal, oil, gas and wood releases it.

## Small amount, big effect

CO₂ makes up only about 0.04% of the air. That small amount holds back some of the heat leaving the ground. Without gases like it, Earth would be freezing.

But CO₂ is rising. Before there were factories, the air held about 278 parts per million. In 2025 the average was about 426, mainly because people burn fuel. That is why Earth is warming.

Walking, cycling, planting trees and saving electricity are small things that help.

## Dry ice

At −78.5 °C, solid CO₂ does not melt. It turns straight into gas. It is called dry ice and is used to keep things cold. It can burn skin with cold and crowd the air out of a closed room, so never touch it or play with it.

## Spotting CO₂

Bubble CO₂ through limewater and it turns cloudy, because calcium carbonate forms, the same substance as limestone: Ca(OH)₂ + CO₂ → CaCO₃ + H₂O. This is an experiment to do with a teacher.

## CO₂ in our games

You build CO₂ in Chip Builds Molecules and bring it into the cell in Chip Visits a Leaf Cell.
`,
            infobox: {
                Formula: 'CO₂',
                Type: 'Compound',
                'State at room temperature': 'Colourless gas',
                'Molar mass': '44.01 g/mol',
                'Solid form': 'Dry ice, turns straight to gas at −78.5 °C',
                'In the air': 'About 426 parts per million in 2025',
            },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-leaf-cell'],
    related: ['life/photosynthesis', 'chemistry/molecule', 'chemistry/ph-scale', 'chemistry/chemical-reaction'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'NOAA Global Monitoring Laboratory, Annual Greenhouse Gas Index', url: 'https://gml.noaa.gov/aggi/aggi.html', accessed: '2026-12-24' },
        { title: 'USGS Water Science School, Sublimation and the Water Cycle', url: 'https://www.usgs.gov/special-topic/water-science-school/science/sublimation-and-water-cycle', accessed: '2026-12-24' },
        { title: 'PubChem (NIH), Carbon Dioxide', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/Carbon-Dioxide', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
