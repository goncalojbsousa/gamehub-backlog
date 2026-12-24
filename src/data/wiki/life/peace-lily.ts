import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'peace-lily',
    text: {
        vi: {
            title: 'Cây lan ý',
            summary: 'Lan ý (Spathiphyllum) là cây ưa bóng, có hoa kèm một chiếc mo trắng như cánh buồm. Cây độc với chó mèo.',
            body: `Tên là lan nhưng lan ý không phải hoa lan. Cây cùng họ với trầu bà và khoai môn.

## Có nuôi chó mèo?

Độc với chó và mèo. Lá có những tinh thể calcium oxalate nhọn như kim. Nhai phải, chó mèo bị rát miệng, lưỡi và môi, chảy nhiều dãi, nôn và khó nuốt. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Hợp với chỗ râm. Không đặt cây ngoài nắng gắt.
- **Tưới:** Đất nên ẩm nhưng không ngập, và hơi khô đi giữa hai lần tưới. Tưới từ dưới đáy chậu rất hợp với lan ý.
- **Độ ẩm:** Nguồn của chúng tôi không ghi mức độ ẩm riêng. Cây thích nơi ấm, khoảng 20 tới 29 °C, và không ưa gió lạnh.

## Có gì hay?

Phần trắng mà ta hay gọi là "cánh hoa" thật ra là một chiếc lá biến đổi, gọi là mo. Hoa thật rất nhỏ, mọc kín trên cái cùi ở giữa. Mo trắng chuyển dần sang xanh nhạt sau khoảng 10 ngày.
`,
            infobox: {
                'Tên khoa học': 'Spathiphyllum',
                'Họ': 'Ráy (Araceae)',
                'Quê gốc': 'Châu Mỹ nhiệt đới, Đông Nam Á và tây Thái Bình Dương',
                'Ánh sáng': 'Bóng râm, tránh nắng chiếu thẳng',
                'Tưới': 'Giữ đất ẩm vừa, không sũng nước',
                'Độ ẩm': 'Hợp với nơi ấm',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Peace lily',
            summary: 'The peace lily (Spathiphyllum) loves shade and carries a white, sail-shaped leaf behind its flowers. It is toxic to dogs and cats.',
            body: `Despite its name, the peace lily is not a true lily. It is related to pothos and taro.

## Do you have pets?

Toxic to dogs and cats. The leaves hold needle-like calcium oxalate crystals. A dog or cat that chews them gets a burning mouth, tongue and lips, drools a lot, vomits and finds it hard to swallow. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It suits a shady spot. Keep it away from strong sun.
- **Watering:** The soil should be moist but never waterlogged, and dry a little between waterings. Watering from below works very well.
- **Humidity:** Our source gives no separate advice on humidity. The plant likes warmth, about 20 to 29 °C, and dislikes cold draughts.

## Good to know

The white "petal" is really a changed leaf called a spathe. The true flowers are tiny and cover the spike in the middle. The white spathe slowly turns pale green after about 10 days.
`,
            infobox: {
                'Scientific name': 'Spathiphyllum',
                'Family': 'Arum family (Araceae)',
                'Native to': 'Tropical America, Southeast Asia and the western Pacific',
                'Light': 'Shade, out of direct sun',
                'Watering': 'Keep the soil moist, not soggy',
                'Humidity': 'Suits a warm place',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/golden-pothos', 'life/swiss-cheese-plant', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Peace lily', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/peace-lily', accessed: '2026-12-24' },
        { title: 'NC State Extension, Spathiphyllum', url: 'https://plants.ces.ncsu.edu/plants/spathiphyllum/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
