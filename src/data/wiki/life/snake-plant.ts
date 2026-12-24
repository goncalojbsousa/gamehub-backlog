import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'snake-plant',
    text: {
        vi: {
            title: 'Cây lưỡi hổ',
            summary: 'Cây lưỡi hổ (Dracaena trifasciata) có lá cứng, dựng đứng như thanh kiếm. Cây chịu bóng và chịu khô tốt, nhưng độc với chó mèo.',
            body: `Lưỡi hổ là một trong những cây khó chết nhất trong nhà. Lá cây dày, có vằn ngang như da hổ.

## Có nuôi chó mèo?

Độc với chó và mèo. Cây chứa saponin; ăn phải thì chó mèo có thể buồn nôn, nôn và tiêu chảy. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Thích có nắng khoảng 2 tới 6 giờ mỗi ngày, nhưng sống được cả ở góc phòng rất ít sáng.
- **Tưới:** Chờ đất khô giữa hai lần tưới. Mùa đông chỉ cần một tới hai tháng một lần. Tưới nhiều quá thì rễ thối.
- **Độ ẩm:** Không cần phun sương.

## Có gì hay?

Tên khoa học *trifasciata* nghĩa là "có ba vạch ngang", dù trên lá thường có nhiều vạch hơn thế. Trước đây cây mang tên *Sansevieria trifasciata*, nên nhiều sách vẫn ghi tên cũ.
`,
            infobox: {
                'Tên khoa học': 'Dracaena trifasciata',
                'Họ': 'Măng tây (Asparagaceae)',
                'Quê gốc': 'Tây và Trung Phi',
                'Ánh sáng': 'Nắng một phần ngày, chịu được chỗ rất tối',
                'Tưới': 'Để đất khô rồi mới tưới',
                'Độ ẩm': 'Chịu được không khí khô',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Snake plant',
            summary: 'The snake plant (Dracaena trifasciata) has stiff, upright leaves like swords. It copes with shade and drought, but is toxic to dogs and cats.',
            body: `The snake plant is one of the hardest houseplants to kill. Its thick leaves have stripes across them, a little like snakeskin.

## Do you have pets?

Toxic to dogs and cats. The plant contains saponins; eating it can cause nausea, vomiting and diarrhoea. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It likes about 2 to 6 hours of sun a day, but also lives in a dim corner.
- **Watering:** Wait until the soil is dry before watering again. In winter once every one to two months is enough. Too much water rots the roots.
- **Humidity:** No misting needed.

## Good to know

The name *trifasciata* means "with three stripes across", though most leaves have more. The plant used to be called *Sansevieria trifasciata*, and many books still use the old name.
`,
            infobox: {
                'Scientific name': 'Dracaena trifasciata',
                'Family': 'Asparagus family (Asparagaceae)',
                'Native to': 'West and Central Africa',
                'Light': 'Sun for part of the day; copes with very low light',
                'Watering': 'Let the soil dry out first',
                'Humidity': 'Copes with dry air',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/spider-plant', 'life/corn-plant', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Snake plant', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/snake-plant', accessed: '2026-12-24' },
        { title: 'NC State Extension, Dracaena trifasciata', url: 'https://plants.ces.ncsu.edu/plants/dracaena-trifasciata/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
