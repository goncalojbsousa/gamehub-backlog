import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'ph-scale',
    text: {
        vi: {
            title: 'Thang pH',
            summary: 'Thang pH cho biết một dung dịch là acid hay base. Dưới 7 là acid, 7 là trung tính, trên 7 là base; mỗi bậc khác nhau 10 lần.',
            body: `Nước chanh có pH khoảng 2, nước tinh khiết là 7, nước vôi trong khoảng 12. Chỉ một con số đã cho biết chất đó là acid hay base.

## Đọc thang pH

- **Dưới 7:** acid. Số càng nhỏ thì tính acid càng cao.
- **Bằng 7:** trung tính, như nước tinh khiết ở 25 °C.
- **Trên 7:** base. Số càng lớn thì tính base càng cao.

| Thứ được đo | pH, khoảng |
| --- | --- |
| Dịch vị trong dạ dày | 1,5–3,5 |
| Nước chanh | 2 |
| Giấm | 2,5 |
| Nước mưa sạch | 5,6 |
| Sữa | 6,7 |
| Nước tinh khiết | 7 |
| Nước baking soda | 8,5 |
| Nước vôi trong | 12,4 |

## Mỗi bậc là 10 lần

pH 5 có tính acid gấp 10 lần pH 6 và gấp 100 lần pH 7. Vì vậy chênh một, hai bậc đã là khác nhau rất nhiều.

pH đo lượng ion H₃O⁺ trong nước. Thang này đếm số mũ của 10, nên nhiều H₃O⁺ hơn thì con số pH lại nhỏ đi.

## Vì sao mưa sạch cũng hơi chua?

CO₂ trong không khí tan vào giọt mưa thành một acid rất yếu. Vì thế mưa sạch có pH khoảng 5,6, không phải 7. Khói bụi có thể làm mưa chua hơn nữa.

## pH và sự sống

Mỗi enzyme có mức pH ưa thích. Pepsin thích nơi rất acid, còn enzyme ở ruột non thì không. Cá, tôm và cây trồng cũng cần nước và đất có pH hợp với mình.

## Đo bằng gì?

Người ta dùng giấy chỉ thị đổi màu hoặc máy đo điện tử. Bạn chỉ nên đo cùng giáo viên hoặc người lớn, và không bao giờ nếm để thử.

## Gặp thang pH trong game

Chip Ghép Phân Tử có thước pH với những thứ quen thuộc. Chip Du Lịch Trong Bụng cho bạn kéo thanh pH để tìm chỗ pepsin làm việc tốt nhất.
`,
            infobox: {
                'Loại': 'Thang đo',
                'Khoảng thường dùng': '0 tới 14',
                'Trung tính': '7, ở 25 °C',
                'Dưới 7': 'Acid',
                'Trên 7': 'Base',
                'Mỗi bậc': 'Khác nhau 10 lần',
            },
        },
        en: {
            title: 'pH scale',
            summary: 'The pH scale shows how acidic or basic a solution is. Below 7 is acid, 7 is neutral, above 7 is base, and each step means 10 times.',
            body: `Lemon juice has a pH of about 2, pure water is 7, and limewater is about 12. A single number tells you whether something is an acid or a base.

## Reading the scale

- **Below 7:** acidic. The smaller the number, the more acidic.
- **Exactly 7:** neutral, like pure water at 25 °C.
- **Above 7:** basic. The larger the number, the more basic.

| What is measured | pH, about |
| --- | --- |
| Stomach juice | 1.5–3.5 |
| Lemon juice | 2 |
| Vinegar | 2.5 |
| Clean rain | 5.6 |
| Milk | 6.7 |
| Pure water | 7 |
| Baking soda in water | 8.5 |
| Limewater | 12.4 |

## Each step is ten times

pH 5 is ten times as acidic as pH 6 and a hundred times as acidic as pH 7. So a gap of one or two steps is already a big difference.

pH measures the amount of H₃O⁺ in water. The scale counts powers of ten, and more H₃O⁺ gives a smaller pH number.

## Why is clean rain slightly sour?

CO₂ from the air dissolves in raindrops and makes a very weak acid. That is why clean rain has a pH of about 5.6 and not 7. Smoke and fumes can make rain more acidic still.

## pH and life

Every enzyme has a pH it likes. Pepsin likes it very acidic; the enzymes of the small intestine do not. Fish, shrimps and crops also need water and soil with a pH that suits them.

## How is it measured?

With paper that changes colour or with an electronic meter. Only measure together with a teacher or a grown-up, and never taste something to test it.

## The pH scale in our games

Chip Builds Molecules has a pH ruler with everyday things on it. In Chip's Tummy Trip you slide the pH to find where pepsin works best.
`,
            infobox: {
                Type: 'Measuring scale',
                'Usual range': '0 to 14',
                Neutral: '7, at 25 °C',
                'Below 7': 'Acid',
                'Above 7': 'Base',
                'Each step': 'A tenfold difference',
            },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-meal-journey'],
    related: ['chemistry/acid-and-base', 'chemistry/water-molecule', 'life/enzyme', 'life/digestive-system', 'glossary/ph-scale'],
    newsSlugs: ['molecule-lab-guide', 'meal-journey-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e, 14.2 pH and pOH', url: 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh', accessed: '2026-12-24' },
        { title: 'USGS Water Science School, pH and Water', url: 'https://www.usgs.gov/water-science-school/science/ph-and-water', accessed: '2026-12-24' },
        { title: 'USGS, Acid rain: pH of common substances', url: 'https://pubs.usgs.gov/gip/acidrain/2.html', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
