import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'moth-orchid',
    text: {
        vi: {
            title: 'Lan hồ điệp',
            summary: 'Lan hồ điệp (Phalaenopsis) là loại lan trồng trong nhà phổ biến nhất, hoa như cánh bướm. Theo ASPCA, cây không độc với chó mèo.',
            body: `Ngoài tự nhiên, lan hồ điệp không mọc dưới đất mà bám trên cây khác. Vì vậy người ta trồng lan trong vỏ cây chứ không dùng đất thường.

## Có nuôi chó mèo?

ASPCA ghi **không độc** với chó và mèo.

## Chăm cây

- **Ánh sáng:** Bậu cửa sổ hướng đông là hợp nhất. Cửa hướng tây hoặc nam thì cần che bớt nắng.
- **Tưới:** Tưới buổi sáng, cho nước chảy qua chậu rồi để ráo hết. Trời nóng thì tưới nhiều hơn. Đừng để chậu đứng trong nước.
- **Độ ẩm:** Thích nơi ấm và ẩm, nhưng không sũng nước.

## Có gì hay?

Rễ lan có chất diệp lục nên cũng quang hợp được như lá. Đó là lý do nhiều người trồng lan trong chậu nhựa trong suốt.
`,
            infobox: {
                'Tên khoa học': 'Phalaenopsis',
                'Họ': 'Lan (Orchidaceae)',
                'Quê gốc': 'Châu Á nhiệt đới và đông bắc Úc',
                'Ánh sáng': 'Ít nắng, sáng dịu',
                'Tưới': 'Khoảng một lần mỗi tuần, để ráo hẳn',
                'Độ ẩm': 'Độ ẩm cao',
                'Chó mèo': 'Không độc (ASPCA)',
            },
        },
        en: {
            title: 'Moth orchid',
            summary: 'The moth orchid (Phalaenopsis) is the most popular indoor orchid, with flowers like moths. The ASPCA lists it as non-toxic to dogs and cats.',
            body: `In the wild, moth orchids do not grow in soil but cling to other plants. That is why they are potted in bark rather than ordinary soil.

## Do you have pets?

The ASPCA lists it as **non-toxic** to dogs and cats.

## Caring for it

- **Light:** An east-facing windowsill is best. West and south windows need some shade.
- **Watering:** Water in the morning, let it run through the pot and drain completely. Water more in hot weather. Never leave the pot standing in water.
- **Humidity:** It likes warm, damp conditions, but never soggy ones.

## Good to know

Its roots contain chlorophyll, so they can photosynthesise like leaves. This is why many growers use clear plastic pots.
`,
            infobox: {
                'Scientific name': 'Phalaenopsis',
                'Family': 'Orchid family (Orchidaceae)',
                'Native to': 'Tropical Asia and north-east Australia',
                'Light': 'Soft, low light',
                'Watering': 'About once a week, then drain fully',
                'Humidity': 'High humidity',
                'Dogs and cats': 'Non-toxic (ASPCA)',
            },
        },
    },
    related: ['life/houseplants', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Moth orchid', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/phalaenopsis-orchid', accessed: '2026-12-24' },
        { title: 'NC State Extension, Phalaenopsis', url: 'https://plants.ces.ncsu.edu/plants/phalaenopsis/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
