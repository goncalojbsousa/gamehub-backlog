import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'swiss-cheese-plant',
    text: {
        vi: {
            title: 'Cây trầu bà lá xẻ',
            summary: 'Trầu bà lá xẻ (Monstera deliciosa) là cây leo nổi tiếng với lá to có lỗ và vết xẻ. Cây độc với chó mèo.',
            body: `Nhiều người gọi cây này là monstera. Lá non thường liền, lá trưởng thành mới có lỗ và vết xẻ.

## Có nuôi chó mèo?

Độc với chó và mèo. Lá có những tinh thể calcium oxalate nhọn như kim. Nhai phải, chó mèo bị rát miệng, lưỡi và môi, chảy nhiều dãi, nôn và khó nuốt. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Thích chỗ sáng vừa, tránh nắng gắt.
- **Tưới:** Tưới đẫm một lần, rồi chờ một phần tư tới một phần ba lớp đất trên cùng khô mới tưới tiếp.
- **Độ ẩm:** Phòng khô thì đặt chậu trên khay sỏi có nước hoặc dùng máy tạo ẩm.

## Có gì hay?

Trong rừng, cây bắt đầu đời mình trên mặt đất, rồi leo lên khi gặp một thân cây chắc. Ngoài tự nhiên cây cao tới khoảng 21 mét, còn trong nhà thường chỉ khoảng 2 mét.
`,
            infobox: {
                'Tên khoa học': 'Monstera deliciosa',
                'Họ': 'Ráy (Araceae)',
                'Quê gốc': 'Từ Mexico tới Panama',
                'Ánh sáng': 'Sáng vừa, không nắng chiếu thẳng',
                'Tưới': 'Tưới đẫm, chờ lớp đất trên khô',
                'Độ ẩm': 'Độ ẩm cao',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Swiss cheese plant',
            summary: 'The Swiss cheese plant (Monstera deliciosa) is a climber famous for big leaves with holes and splits. It is toxic to dogs and cats.',
            body: `Many people simply call it monstera. Young leaves are usually whole; the holes and splits come with age.

## Do you have pets?

Toxic to dogs and cats. The leaves hold needle-like calcium oxalate crystals. A dog or cat that chews them gets a burning mouth, tongue and lips, drools a lot, vomits and finds it hard to swallow. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It likes a moderately bright spot away from strong sun.
- **Watering:** Water thoroughly, then wait until the top quarter to third of the soil is dry.
- **Humidity:** In a dry room, use a tray of wet pebbles or a humidifier.

## Good to know

In the forest it starts life on the ground, then climbs when it meets a sturdy tree. In the wild it can reach about 21 metres, but indoors it usually stays around 2 metres.
`,
            infobox: {
                'Scientific name': 'Monstera deliciosa',
                'Family': 'Arum family (Araceae)',
                'Native to': 'Mexico to Panama',
                'Light': 'Medium light, no direct sun',
                'Watering': 'Water well, then let the top dry',
                'Humidity': 'High humidity',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/golden-pothos', 'life/peace-lily', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Swiss cheese plant', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/swiss-cheese-plant', accessed: '2026-12-24' },
        { title: 'NC State Extension, Monstera deliciosa', url: 'https://plants.ces.ncsu.edu/plants/monstera-deliciosa/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
