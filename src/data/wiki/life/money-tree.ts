import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'money-tree',
    text: {
        vi: {
            title: 'Cây kim ngân',
            summary: 'Kim ngân (Pachira aquatica) hay được tết nhiều thân thành bím. ASPCA xếp cây vào nhóm không độc với chó mèo.',
            body: `Ngoài tự nhiên, kim ngân mọc ở đầm nước ngọt và ven sông, cao tới khoảng 18 mét. Trong nhà cây thường chỉ cao khoảng 2 mét.

## Có nuôi chó mèo?

ASPCA ghi **không độc** với chó và mèo, nhưng ăn phải vẫn có thể buồn nôn, nôn hoặc đi phân lỏng. Đại học Bang North Carolina cũng ghi mèo có thể bị đau bụng nhẹ tới vừa. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Nắng chiếu thẳng có thể làm cháy lá.
- **Tưới:** Đất nên ẩm nhưng không đọng nước, vì rễ dễ thối.
- **Độ ẩm:** Cây hợp với nơi ấm, khoảng 18 tới 24 °C.

## Có gì hay?

Thân cây non rất dẻo nên người trồng tết được nhiều cây lại với nhau. Hoa kim ngân to, thơm về đêm và chỉ nở đúng một ngày, nhưng cây trong nhà gần như không ra hoa.
`,
            infobox: {
                'Tên khoa học': 'Pachira aquatica',
                'Họ': 'Cẩm quỳ (Malvaceae)',
                'Quê gốc': 'Từ Mexico tới Nam Mỹ nhiệt đới',
                'Ánh sáng': 'Sáng gián tiếp hoặc nửa nắng nửa râm',
                'Tưới': 'Giữ đất ẩm, thoát nước tốt',
                'Độ ẩm': 'Thích không khí ẩm',
                'Chó mèo': 'Không độc (ASPCA), có thể đau bụng nhẹ',
            },
        },
        en: {
            title: 'Money tree',
            summary: 'The money tree (Pachira aquatica) is often sold with its stems braided together. The ASPCA lists it as non-toxic to dogs and cats.',
            body: `In the wild it grows in freshwater swamps and along rivers, up to about 18 metres tall. Indoors it usually reaches about 2 metres.

## Do you have pets?

The ASPCA lists it as **non-toxic** to dogs and cats, but says eating it may still cause nausea, vomiting or loose stool. North Carolina State University also notes mild to moderate stomach upset in cats. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** Direct sun can scorch the leaves.
- **Watering:** Keep the soil moist but never standing in water, or the roots rot.
- **Humidity:** It suits a warm place, about 18 to 24 °C.

## Good to know

Young trunks are so flexible that growers can braid several together. The flowers are large, scented at night and open for just one day, but houseplants almost never bloom.
`,
            infobox: {
                'Scientific name': 'Pachira aquatica',
                'Family': 'Mallow family (Malvaceae)',
                'Native to': 'Mexico to tropical South America',
                'Light': 'Indirect light, or part sun and part shade',
                'Watering': 'Moist soil that drains well',
                'Humidity': 'Likes humid air',
                'Dogs and cats': 'Non-toxic (ASPCA), may upset the stomach',
            },
        },
    },
    related: ['life/houseplants', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Money tree', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/money-tree', accessed: '2026-12-24' },
        { title: 'NC State Extension, Pachira aquatica', url: 'https://plants.ces.ncsu.edu/plants/pachira-aquatica/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
