import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'water-molecule',
    text: {
        vi: {
            title: 'Phân tử nước',
            summary: 'Nước (H₂O) gồm một nguyên tử oxygen nối với hai nguyên tử hydrogen. Các phân tử níu nhau nên nước đọng thành giọt và đá nổi.',
            body: `Nước quen tới mức ta quên rằng nó rất lạ. Đá nổi, giọt nước tròn, cây cao vẫn hút được nước: tất cả nhờ hình dạng của một phân tử nhỏ.

## Phân tử hình chữ V

Trong H₂O, hai nguyên tử hydrogen nằm lệch về một phía của oxygen, tạo thành hình chữ V. Oxygen kéo electron mạnh hơn, nên phía oxygen hơi âm, phía hydrogen hơi dương.

Phía dương của phân tử này hút phía âm của phân tử kia. Vì vậy các phân tử nước luôn níu lấy nhau.

## Nhờ níu nhau mà

- Nước đọng thành giọt tròn trên lá sen.
- Con gọng vó đứng được trên mặt ao.
- Nước đi thành cột dài từ rễ lên ngọn cây.
- Nhiều chất như muối và đường tan trong nước.

## Vì sao đá nổi?

Khi đông lại, các phân tử nước xếp thành mạng có nhiều khoảng trống. Vì vậy đá nhẹ hơn nước lỏng cùng thể tích chừng một phần mười và nổi lên.

Nước nặng nhất ở khoảng 4 °C. Nhờ thế hồ đóng băng từ mặt xuống, và cá vẫn sống ở phía dưới.

## Đun sôi có tách nước không?

Không. Hơi nước vẫn là H₂O. Muốn tách nước thành hydrogen và oxygen thì phải làm đứt liên kết, ví dụ bằng dòng điện: 2H₂O → 2H₂ + O₂. Đây là việc của phòng thí nghiệm, không làm ở nhà.

## Gặp nước trong game

Trong Chip Ghép Phân Tử, nước là một trong những phân tử đầu tiên bạn ghép. Trong Chip Chăm Ruộng Lúa, giữ đúng mực nước là việc của mỗi ngày.
`,
            infobox: {
                'Công thức': 'H₂O',
                'Loại': 'Hợp chất',
                'Thể ở nhiệt độ phòng': 'Lỏng',
                'Đông đặc': '0 °C',
                'Sôi': '100 °C, ở mực nước biển',
                'Nặng nhất khi': 'Khoảng 4 °C',
                'pH khi tinh khiết': '7, ở 25 °C',
            },
        },
        en: {
            title: 'The water molecule',
            summary: 'Water (H₂O) is one oxygen atom joined to two hydrogen atoms. The molecules cling together, so water forms drops and ice floats.',
            body: `Water is so familiar that we forget how strange it is. Ice floats, drops are round, and tall trees can drink: all thanks to the shape of one small molecule.

## A V-shaped molecule

In H₂O the two hydrogen atoms sit towards one side of the oxygen, making a V. Oxygen pulls harder on the electrons, so its side is slightly negative and the hydrogen side slightly positive.

The positive side of one molecule attracts the negative side of the next. Water molecules are always holding on to each other.

## Because they hold on

- Water gathers into round drops on a lotus leaf.
- Pond skaters can stand on the surface.
- Water rises in long columns from root to treetop.
- Many things, such as salt and sugar, dissolve in it.

## Why does ice float?

When water freezes, its molecules line up in a network with a lot of empty space. Ice is therefore about one tenth lighter than the same volume of liquid water, and it floats.

Water is densest at about 4 °C. That is why lakes freeze from the top down, and fish can live on below.

## Does boiling split water?

No. Steam is still H₂O. To split water into hydrogen and oxygen you have to break its bonds, for example with electricity: 2H₂O → 2H₂ + O₂. That belongs in a laboratory, not at home.

## Water in our games

In Chip Builds Molecules, water is one of the first molecules you make. In Chip and the Rice Field, keeping the right water level is a daily job.
`,
            infobox: {
                Formula: 'H₂O',
                Type: 'Compound',
                'State at room temperature': 'Liquid',
                Freezes: '0 °C',
                Boils: '100 °C, at sea level',
                'Densest at': 'About 4 °C',
                'pH when pure': '7, at 25 °C',
            },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-rice-field'],
    related: ['chemistry/molecule', 'chemistry/ph-scale', 'chemistry/atom', 'life/photosynthesis'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'USGS Water Science School, Water Density', url: 'https://www.usgs.gov/water-science-school/science/water-density', accessed: '2026-12-24' },
        { title: 'USGS Water Science School, Facts About Water', url: 'https://www.usgs.gov/special-topic/water-science-school/science/facts-about-water', accessed: '2026-12-24' },
        { title: 'OpenStax Chemistry 2e, 7.6 Molecular Structure and Polarity', url: 'https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
