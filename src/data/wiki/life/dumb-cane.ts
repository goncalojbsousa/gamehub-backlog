import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'dumb-cane',
    text: {
        vi: {
            title: 'Cây vạn niên thanh',
            summary: 'Vạn niên thanh (Dieffenbachia) có lá to lốm đốm trắng kem. Cây độc với chó mèo và cả với trẻ nhỏ nếu nhai phải.',
            body: `Ở Việt Nam, tên "vạn niên thanh" còn dùng cho vài loài khác. Trang này nói về loài *Dieffenbachia seguine*, thân thẳng, lá to có đốm.

## Có nuôi chó mèo?

Độc với chó và mèo. Lá có những tinh thể calcium oxalate nhọn như kim. Nhai phải, chó mèo bị rát miệng, lưỡi và môi, chảy nhiều dãi, nôn và khó nuốt. **Trẻ nhỏ nhai phải cũng bị rát và sưng miệng.** Rửa tay sau khi chạm vào cây và đừng dụi mắt. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Tránh nắng chiếu thẳng.
- **Tưới:** Chờ khoảng 2–3 xentimet đất trên mặt khô hẳn rồi tưới tiếp, để rễ không bị thối.
- **Độ ẩm:** Tránh để cây ở chỗ gió lạnh.

## Có gì hay?

Tên tiếng Anh "dumb cane" nghĩa là "cây làm câm", vì nhựa cây có thể làm người nhai phải bị sưng họng và khó nói.
`,
            infobox: {
                'Tên khoa học': 'Dieffenbachia seguine',
                'Họ': 'Ráy (Araceae)',
                'Quê gốc': 'Vùng Caribe tới Nam Mỹ nhiệt đới',
                'Ánh sáng': 'Sáng gián tiếp',
                'Tưới': 'Tưới đẫm, chờ mặt đất khô',
                'Độ ẩm': 'Độ ẩm cao',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Dumb cane',
            summary: 'Dumb cane (Dieffenbachia) has large leaves with creamy patches. It is toxic to dogs and cats, and to small children who chew it.',
            body: `This page is about *Dieffenbachia seguine*, with an upright stem and large, spotted leaves.

## Do you have pets?

Toxic to dogs and cats. The leaves hold needle-like calcium oxalate crystals. A dog or cat that chews them gets a burning mouth, tongue and lips, drools a lot, vomits and finds it hard to swallow. **Small children who chew it also get a sore, swollen mouth.** Wash your hands after touching the plant and do not rub your eyes. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** Keep it out of direct sun.
- **Watering:** Wait until the top 2–3 centimetres of soil are completely dry, so the roots do not rot.
- **Humidity:** Keep it away from cold draughts.

## Good to know

The name "dumb cane" comes from its sap, which can swell the throat of someone who chews it and make it hard to speak.
`,
            infobox: {
                'Scientific name': 'Dieffenbachia seguine',
                'Family': 'Arum family (Araceae)',
                'Native to': 'The Caribbean to tropical South America',
                'Light': 'Indirect light',
                'Watering': 'Water well, then let the surface dry',
                'Humidity': 'High humidity',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/golden-pothos', 'life/peace-lily', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Dumb cane', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/dieffenbachia', accessed: '2026-12-24' },
        { title: 'NC State Extension, Dieffenbachia seguine', url: 'https://plants.ces.ncsu.edu/plants/dieffenbachia-seguine/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
