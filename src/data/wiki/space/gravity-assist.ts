import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'gravity-assist',
    text: {
        vi: {
            title: 'Mượn lực hấp dẫn',
            summary: 'Mượn lực hấp dẫn là cách tàu vũ trụ lướt qua một hành tinh để đổi hướng và tăng hoặc giảm tốc mà tốn rất ít nhiên liệu.',
            body: `Muốn đi xa, tàu vũ trụ cần rất nhiều nhiên liệu. Nhiên liệu lại nặng. Vì vậy các kỹ sư cho tàu "đi nhờ" các hành tinh.

## Nó hoạt động thế nào?

Hãy nghĩ tới một quả bóng nảy vào đầu tàu hoả đang chạy. Bóng bật ra nhanh hơn, vì nhận thêm tốc độ của đoàn tàu.

Hành tinh cũng đang chạy rất nhanh quanh Mặt Trời. Khi tàu vũ trụ bay sát, lực hút của hành tinh bẻ cong đường bay và kéo tàu đi theo.

- **Lướt qua phía sau** hành tinh: tàu nhanh lên.
- **Lướt qua phía trước** hành tinh: tàu chậm lại.

Tàu không lấy năng lượng từ hư không. Hành tinh chậm lại một chút xíu, ít tới mức không đo được, vì nó nặng hơn tàu rất nhiều.

Nếu hành tinh đứng yên, tàu lao vào nhanh bao nhiêu thì lúc bay ra chậm lại bấy nhiêu. Khi đó chỉ có hướng bay thay đổi.

## Những chuyến bay thật

| Tàu | Mượn lực của | Để tới |
| --- | --- | --- |
| Voyager 2 | Sao Mộc, Sao Thổ, Sao Thiên Vương | Sao Hải Vương |
| Galileo | Sao Kim, Trái Đất (hai lần) | Sao Mộc |
| Cassini | Sao Kim (hai lần), Trái Đất, Sao Mộc | Sao Thổ |
| New Horizons | Sao Mộc | Sao Diêm Vương |

Đi về phía Mặt Trời thì ngược lại: tàu càng lúc càng nhanh và phải hãm bớt. BepiColombo đã lướt qua Sao Thủy sáu lần trước khi vào được quỹ đạo.

## Trên Game9K

Chip Phóng Tàu dạy đúng bài này. Có 24 chuyến bay, nhiều chuyến kể lại hành trình của các tàu trong bảng trên. Mỗi chuyến mở thêm một trang sổ tay.
`,
            infobox: {
                'Tên khác': 'Cú ném hấp dẫn, trợ lực hấp dẫn',
                'Dùng để': 'Đổi hướng, tăng tốc hoặc giảm tốc',
                'Ví dụ nổi tiếng': 'Voyager 2, Cassini, New Horizons, BepiColombo',
            },
        },
        en: {
            title: 'Gravity assist',
            summary: 'A gravity assist is when a spacecraft swings past a planet to turn, speed up or slow down while using very little fuel.',
            body: `Going far takes a lot of fuel, and fuel is heavy. So engineers let spacecraft hitch a ride with planets.

## How does it work?

Think of a ball bouncing off the front of a moving train. It comes back faster, because it picks up some of the train’s speed.

Planets move very fast around the Sun. When a spacecraft passes close by, the planet’s gravity bends its path and pulls it along.

- **Pass behind** the planet, and the ship speeds up.
- **Pass in front** of it, and the ship slows down.

The energy does not come from nowhere. The planet slows down too, by an amount too tiny to measure, because it is so much heavier.

If the planet were standing still, the ship would lose on the way out exactly the speed it gained on the way in. Only its direction would change.

## Real flights

| Spacecraft | Borrowed from | To reach |
| --- | --- | --- |
| Voyager 2 | Jupiter, Saturn, Uranus | Neptune |
| Galileo | Venus, Earth (twice) | Jupiter |
| Cassini | Venus (twice), Earth, Jupiter | Saturn |
| New Horizons | Jupiter | Pluto |

Flying towards the Sun is the opposite problem: a ship goes faster and faster and has to brake. BepiColombo swung past Mercury six times before it could enter orbit.

## On Game9K

Chip’s Orbit Launch teaches exactly this. It has 24 missions, many of them retelling the flights in the table, and each one opens a new page in your notebook.
`,
            infobox: {
                'Also called': 'Gravitational slingshot',
                'Used to': 'Change direction, speed up or slow down',
                'Famous examples': 'Voyager 2, Cassini, New Horizons, BepiColombo',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/gravity', 'space/orbit', 'space/jupiter', 'space/venus', 'glossary/gravity-assist'],
    sources: [
        { title: 'NASA · A Gravity Assist Primer', url: 'https://science.nasa.gov/learn/basics-of-space-flight/primer/', accessed: '2026-12-24' },
        { title: 'NASA · Voyager 2', url: 'https://science.nasa.gov/mission/voyager/voyager-2/', accessed: '2026-12-24' },
        { title: 'NASA · New Horizons', url: 'https://science.nasa.gov/mission/new-horizons/', accessed: '2026-12-24' },
        { title: 'ESA · BepiColombo', url: 'https://www.esa.int/missions/about-us/directorates/science/bepicolombo', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
