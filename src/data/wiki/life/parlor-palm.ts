import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'parlor-palm',
    text: {
        vi: {
            title: 'Cây cau tiểu trâm',
            summary: 'Cau tiểu trâm (Chamaedorea elegans) là loài cau nhỏ, hợp để bàn và chỗ ít sáng. Theo ASPCA, cây không độc với chó mèo.',
            body: `Trong rừng, cau tiểu trâm sống dưới tán cây lớn, nên quen với ánh sáng yếu.

## Có nuôi chó mèo?

ASPCA ghi **không độc** với chó và mèo. Nếu cây có quả thì đừng chạm vào nước quả, vì có thể làm ngứa da.

## Chăm cây

- **Ánh sáng:** Hợp nhất là gần cửa sổ hướng bắc hoặc hướng đông.
- **Tưới:** Đừng tưới quá nhiều. Cây chịu được khô một thời gian ngắn, nhưng xanh tốt hơn khi đất ẩm.
- **Độ ẩm:** Chịu được không khí khô trong phòng.

## Có gì hay?

Mỗi cây chỉ có một thân. Chậu cây trông um tùm là vì người trồng đặt ba cây trở lên chung một chậu.
`,
            infobox: {
                'Tên khoa học': 'Chamaedorea elegans',
                'Họ': 'Cau (Arecaceae)',
                'Quê gốc': 'Từ Mexico tới Honduras',
                'Ánh sáng': 'Sáng gián tiếp, chịu được chỗ ít sáng',
                'Tưới': 'Để đất hơi khô rồi mới tưới',
                'Độ ẩm': 'Độ ẩm thấp tới vừa',
                'Chó mèo': 'Không độc (ASPCA)',
            },
        },
        en: {
            title: 'Parlor palm',
            summary: 'The parlor palm (Chamaedorea elegans) is a small palm for desks and dim corners. The ASPCA lists it as non-toxic to dogs and cats.',
            body: `In the forest it lives beneath taller trees, so it is used to weak light.

## Do you have pets?

The ASPCA lists it as **non-toxic** to dogs and cats. If the plant has fruit, do not touch the juice: it can irritate the skin.

## Caring for it

- **Light:** Near a north- or east-facing window is best.
- **Watering:** Do not overwater. It survives short dry spells but grows fuller in moist soil.
- **Humidity:** It copes with dry indoor air.

## Good to know

Each plant has just one stem. A pot looks bushy because growers put three or more plants in it.
`,
            infobox: {
                'Scientific name': 'Chamaedorea elegans',
                'Family': 'Palm family (Arecaceae)',
                'Native to': 'Mexico to Honduras',
                'Light': 'Indirect light; copes with low light',
                'Watering': 'Let the soil dry slightly first',
                'Humidity': 'Low to medium humidity',
                'Dogs and cats': 'Non-toxic (ASPCA)',
            },
        },
    },
    related: ['life/houseplants', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Parlor palm', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/parlor-palm', accessed: '2026-12-24' },
        { title: 'NC State Extension, Chamaedorea elegans', url: 'https://plants.ces.ncsu.edu/plants/chamaedorea-elegans/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
