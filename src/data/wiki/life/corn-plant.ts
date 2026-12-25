import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'corn-plant',
    text: {
        vi: {
            title: 'Cây thiết mộc lan',
            summary: 'Thiết mộc lan (Dracaena fragrans) có thân gỗ và lá dài như lá ngô. Hoa thơm về đêm. Cây độc với chó mèo.',
            body: `Nhiều nhà gọi đây là cây phát tài, nhưng tên đó còn dùng cho vài loài khác. Cây lớn chậm, thân thẳng, hay bán thành từng khúc.

## Có nuôi chó mèo?

Độc với chó và mèo. Cây chứa saponin; ăn phải thì chó mèo có thể nôn, bỏ ăn, chảy dãi và ủ rũ. Mèo có thể giãn đồng tử. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Nắng chiếu thẳng làm cháy lá, còn thiếu sáng quá thì lá nhỏ hẹp lại.
- **Tưới:** Giữ đất ẩm trong mùa cây lớn, giảm nước vào mùa đông. Chậu cần có lỗ thoát.
- **Độ ẩm:** Không khí khô làm đầu lá chuyển nâu.

## Có gì hay?

Chữ *fragrans* nghĩa là "thơm". Cây trong nhà hiếm khi ra hoa, nhưng khi nở thì ban đêm hoa thơm rất đậm.
`,
            infobox: {
                'Tên khoa học': 'Dracaena fragrans',
                'Họ': 'Măng tây (Asparagaceae)',
                'Quê gốc': 'Châu Phi nhiệt đới',
                'Ánh sáng': 'Sáng vừa tới sáng, không nắng chiếu thẳng',
                'Tưới': 'Giữ đất ẩm, mùa đông tưới ít',
                'Độ ẩm': 'Không để không khí khô quá',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Corn plant',
            summary: 'The corn plant (Dracaena fragrans) has a woody stem and long leaves like maize. Its flowers smell at night. It is toxic to dogs and cats.',
            body: `It is not related to maize; it only looks like it. It grows slowly on a straight stem and is often sold as cut lengths.

## Do you have pets?

Toxic to dogs and cats. The plant contains saponins; eating it can cause vomiting, loss of appetite, drooling and low spirits. Cats may have wide pupils. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** Direct sun burns the leaves; with too little light they grow narrow.
- **Watering:** Keep the soil moist while the plant is growing and cut back in winter. The pot needs drainage holes.
- **Humidity:** Dry air turns the leaf tips brown.

## Good to know

The name *fragrans* means "fragrant". It rarely flowers indoors, but when it does, the scent at night is very strong.
`,
            infobox: {
                'Scientific name': 'Dracaena fragrans',
                'Family': 'Asparagus family (Asparagaceae)',
                'Native to': 'Tropical Africa',
                'Light': 'Medium to bright light, no direct sun',
                'Watering': 'Keep the soil moist, less in winter',
                'Humidity': 'Not too dry',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/snake-plant', 'life/spider-plant', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Corn plant', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/corn-plant', accessed: '2026-12-24' },
        { title: 'NC State Extension, Dracaena fragrans', url: 'https://plants.ces.ncsu.edu/plants/dracaena-fragrans/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
