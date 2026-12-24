import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'aloe-vera',
    text: {
        vi: {
            title: 'Cây nha đam',
            summary: 'Nha đam, hay lô hội (Aloe vera), là cây mọng nước ưa nắng, trữ nước trong lá dày. Cây độc với chó mèo.',
            body: `Lá nha đam mọc thành hình hoa thị, mép lá có gai nhỏ. Bên trong lá là lớp gel trong suốt chứa đầy nước.

## Có nuôi chó mèo?

Độc với chó và mèo. Lá chứa saponin và anthraquinone; ăn phải thì chó mèo có thể nôn, lờ đờ và tiêu chảy. Nếu nghi thú nuôi đã ăn phải cây, hãy gọi bác sĩ thú y ngay và mang theo ảnh hoặc một chiếc lá.

## Chăm cây

- **Ánh sáng:** Thích nắng cả ngày hoặc nắng một phần ngày. Bậu cửa sổ nhiều nắng là hợp nhất.
- **Tưới:** Chờ đất khô hoàn toàn. Mùa đông tưới ít hơn nữa. Chậu cần có lỗ thoát nước, chậu đất nung là tốt nhất.
- **Độ ẩm:** Cây quen với nơi khô, nên đất thoát nước nhanh quan trọng hơn độ ẩm.

## Có gì hay?

Chữ *vera* trong tiếng Latin nghĩa là "thật". Cây từ ba tuổi trở lên có thể ra một cành hoa hình ống, màu cam hoặc vàng, nở dần từ dưới lên.
`,
            infobox: {
                'Tên khoa học': 'Aloe vera',
                'Họ': 'Lô hội (Asphodelaceae)',
                'Quê gốc': 'Bán đảo Ả Rập',
                'Ánh sáng': 'Nhiều nắng',
                'Tưới': 'Để đất khô hẳn rồi mới tưới',
                'Độ ẩm': 'Không cần không khí ẩm',
                'Chó mèo': 'Độc với chó và mèo',
            },
        },
        en: {
            title: 'Aloe vera',
            summary: 'Aloe vera is a sun-loving succulent that stores water in its thick leaves. It is toxic to dogs and cats.',
            body: `The leaves grow in a rosette and have small teeth along the edges. Inside is a clear gel full of water.

## Do you have pets?

Toxic to dogs and cats. The leaves contain saponins and anthraquinones; eating them can cause vomiting, tiredness and diarrhoea. If you think a pet has eaten it, call a vet straight away and bring a photo or a leaf.

## Caring for it

- **Light:** It likes sun all day or for part of the day. A sunny windowsill is best.
- **Watering:** Wait until the soil is fully dry. Water even less in winter. The pot needs drainage holes, and clay is best.
- **Humidity:** It is used to dry places, so fast-draining soil matters more than humidity.

## Good to know

The Latin word *vera* means "true". Once a plant is about three years old it may send up a stem of orange or yellow tube-shaped flowers that open from the bottom up.
`,
            infobox: {
                'Scientific name': 'Aloe vera',
                'Family': 'Aloe family (Asphodelaceae)',
                'Native to': 'Arabian Peninsula',
                'Light': 'Plenty of sun',
                'Watering': 'Let the soil dry out completely',
                'Humidity': 'No humid air needed',
                'Dogs and cats': 'Toxic to dogs and cats',
            },
        },
    },
    related: ['life/houseplants', 'life/photosynthesis'],
    sources: [
        { title: 'ASPCA Poison Control, Aloe vera', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/aloe', accessed: '2026-12-24' },
        { title: 'NC State Extension, Aloe vera', url: 'https://plants.ces.ncsu.edu/plants/aloe-vera/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
