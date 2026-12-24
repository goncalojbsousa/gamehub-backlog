import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'spider-plant',
    text: {
        vi: {
            title: 'Cây dây nhện',
            summary: 'Cây dây nhện (Chlorophytum comosum) thả những cây con lủng lẳng như nhện treo tơ. ASPCA xếp cây vào nhóm không độc với chó mèo.',
            body: `Lá dây nhện dài và mảnh, thường có sọc trắng. Cây rất hợp để trồng trong chậu treo.

## Có nuôi chó mèo?

Danh sách của ASPCA ghi **không độc** với chó và mèo. Nhưng một bài khác, cũng của ASPCA, nói ăn phải một ít có thể bị nôn và tiêu chảy nhẹ. Vì vậy vẫn nên treo cây ngoài tầm với của thú nuôi. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Thích ánh sáng vừa, chịu được bóng râm. Nắng chiếu thẳng làm hại lá.
- **Tưới:** Cây lớn tốt nhất khi đất ẩm, nhưng vẫn chịu được lúc quên tưới. Mùa đông tưới ít lại. Chlorine và fluoride trong nước máy có thể làm cháy đầu lá.
- **Độ ẩm:** Có thể đặt chậu trên khay sỏi có nước.

## Có gì hay?

Cây mẹ mọc ra những thân dài, đầu mỗi thân có một cây con. Cắt cây con đem trồng là có cây mới. Cây ra nhiều cây con hơn khi ngày ngắn, dưới 12 giờ sáng mỗi ngày.
`,
            infobox: {
                'Tên khoa học': 'Chlorophytum comosum',
                'Họ': 'Măng tây (Asparagaceae)',
                'Quê gốc': 'Châu Phi nhiệt đới và Nam Phi',
                'Ánh sáng': 'Sáng vừa, không nắng chiếu thẳng',
                'Tưới': 'Giữ đất ẩm, chịu được khô',
                'Độ ẩm': 'Độ ẩm vừa',
                'Chó mèo': 'Không độc (ASPCA), có thể đau bụng nhẹ',
            },
        },
        en: {
            title: 'Spider plant',
            summary: 'The spider plant (Chlorophytum comosum) dangles baby plants like spiders on a thread. The ASPCA lists it as non-toxic to dogs and cats.',
            body: `The leaves are long and narrow, often with white stripes. It is a perfect plant for a hanging pot.

## Do you have pets?

The ASPCA list says **non-toxic** to dogs and cats. Another article, also by the ASPCA, says that eating a little may cause mild vomiting and diarrhoea. So it is still best to hang the plant out of reach. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It likes medium light and copes with shade. Direct sun harms the leaves.
- **Watering:** It grows best in moist soil but forgives a missed watering. Water less in winter. Chlorine and fluoride in tap water can burn the leaf tips.
- **Humidity:** You can stand the pot on a tray of pebbles with water.

## Good to know

The mother plant sends out long stems with a baby plant at each tip. Cut one off, pot it, and you have a new plant. More babies appear when days are short, with less than 12 hours of light.
`,
            infobox: {
                'Scientific name': 'Chlorophytum comosum',
                'Family': 'Asparagus family (Asparagaceae)',
                'Native to': 'Tropical and southern Africa',
                'Light': 'Medium light, no direct sun',
                'Watering': 'Keep the soil moist; copes with drought',
                'Humidity': 'Medium humidity',
                'Dogs and cats': 'Non-toxic (ASPCA), may upset the stomach',
            },
        },
    },
    related: ['life/houseplants', 'life/snake-plant', 'life/corn-plant', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Spider plant', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/spider-plant', accessed: '2026-12-24' },
        { title: 'ASPCA: Is That Houseplant Safe for Your Pets?', url: 'https://www.aspca.org/news/houseplant-safe-your-pets', accessed: '2026-12-24' },
        { title: 'NC State Extension, Chlorophytum comosum', url: 'https://plants.ces.ncsu.edu/plants/chlorophytum-comosum/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
