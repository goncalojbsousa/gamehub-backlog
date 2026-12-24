import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'golden-pothos',
    text: {
        vi: {
            title: 'Cây trầu bà vàng',
            summary: 'Trầu bà vàng (Epipremnum aureum) là cây dây leo lá hình tim, rất dễ trồng và cắm nước cũng ra rễ. Cây độc với chó mèo.',
            body: `Trầu bà vàng hay được treo cho dây rủ xuống, hoặc cho leo lên cột. Lá bóng, xanh pha vàng.

## Có nuôi chó mèo?

Độc với chó và mèo. Lá có những tinh thể calcium oxalate nhọn như kim. Nhai phải, chó mèo bị rát miệng, lưỡi và môi, chảy nhiều dãi, nôn và khó nuốt. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Thích chỗ sáng mà nắng không chiếu thẳng. Cây sống được lâu ở nơi ít sáng.
- **Tưới:** Chờ đất khô giữa hai lần tưới, và chọn đất thoát nước tốt.
- **Độ ẩm:** Có thể đặt chậu trên khay sỏi có nước để tăng độ ẩm.

## Có gì hay?

Trong nhà, lá trầu bà vàng thường nhỏ. Khi có chỗ bám để leo và đủ sáng, cây mới ra những chiếc lá trưởng thành to hơn hẳn. Dây có thể dài tới khoảng 12 mét.
`,
            infobox: {
                'Tên khoa học': 'Epipremnum aureum',
                'Họ': 'Ráy (Araceae)',
                'Quê gốc': 'Quần đảo Société, Thái Bình Dương',
                'Ánh sáng': 'Sáng gián tiếp, chịu được chỗ ít sáng',
                'Tưới': 'Để đất khô rồi mới tưới',
                'Độ ẩm': 'Thích không khí ẩm',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Golden pothos',
            summary: 'Golden pothos (Epipremnum aureum) is an easy climbing vine with heart-shaped leaves that roots even in water. It is toxic to dogs and cats.',
            body: `Golden pothos is often hung up so its stems trail down, or trained up a pole. The leaves are glossy green with splashes of yellow.

## Do you have pets?

Toxic to dogs and cats. The leaves hold needle-like calcium oxalate crystals. A dog or cat that chews them gets a burning mouth, tongue and lips, drools a lot, vomits and finds it hard to swallow. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It likes a bright spot out of direct sun, and can live for a long time in low light.
- **Watering:** Let the potting mix dry between waterings, and use one that drains well.
- **Humidity:** Standing the pot on a tray of wet pebbles raises the humidity.

## Good to know

Indoors the leaves usually stay small. Only when the vine has something to climb and enough light does it grow its much larger adult leaves. The stems can reach about 12 metres.
`,
            infobox: {
                'Scientific name': 'Epipremnum aureum',
                'Family': 'Arum family (Araceae)',
                'Native to': 'Society Islands, Pacific Ocean',
                'Light': 'Bright, indirect light; copes with low light',
                'Watering': 'Let the soil dry out first',
                'Humidity': 'Likes humid air',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/peace-lily', 'life/swiss-cheese-plant', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Golden pothos', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/golden-pothos', accessed: '2026-12-24' },
        { title: 'NC State Extension, Epipremnum aureum', url: 'https://plants.ces.ncsu.edu/plants/epipremnum-aureum/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
