import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'astronomical-unit',
    text: {
        vi: {
            title: 'Đơn vị thiên văn (AU)',
            summary: 'Một đơn vị thiên văn (AU) bằng khoảng cách trung bình từ Trái Đất tới Mặt Trời, tức khoảng 150 triệu km.',
            body: `Ki-lô-mét rất tiện để đo đường về quê. Nhưng trong Hệ Mặt Trời, con số dài tới mức khó đọc. Sao Hải Vương cách Mặt Trời khoảng 4.500.000.000 km. Viết là **30 AU** gọn hơn nhiều.

## Ưu điểm: so sánh được ngay

Vì 1 AU là khoảng cách của Trái Đất, số AU cho biết một nơi xa gấp mấy lần chúng ta.

| Hành tinh | Cách Mặt Trời (AU) | Ánh sáng Mặt Trời đi mất |
| --- | --- | --- |
| Sao Thủy | 0,39 | Khoảng 3 phút |
| Sao Kim | 0,72 | Khoảng 6 phút |
| Trái Đất | 1 | Khoảng 8 phút |
| Sao Hỏa | 1,52 | Khoảng 13 phút |
| Sao Mộc | 5,2 | Khoảng 43 phút |
| Sao Thổ | 9,5 | Khoảng 1 giờ 20 phút |
| Sao Thiên Vương | 19,2 | Khoảng 2 giờ 40 phút |
| Sao Hải Vương | 30,1 | Khoảng 4 giờ 10 phút |

Nhìn bảng, bạn thấy bốn hành tinh đầu ở sát nhau, còn bốn hành tinh khổng lồ cách nhau rất xa.

## Thử làm mô hình

Lấy 1 AU bằng một bước chân dài 1 mét. Trái Đất cách Mặt Trời 1 mét, Sao Mộc hơn 5 mét, Sao Hải Vương 30 mét. Ở tỉ lệ này, ngôi sao gần nhất cách bạn khoảng 268 km!

Vì vậy, để đo tới các ngôi sao, người ta dùng [năm ánh sáng](/wiki/space/light-year).

## Trên Game9K

[Hệ Mặt Trời](/journey/system) ghi mọi toạ độ bằng AU, với Mặt Trời ở số 0. Có hai chế độ: "Thật" giữ đúng tỉ lệ, "Dễ nhìn" kéo các hành tinh xa lại gần cho vừa màn hình.
`,
            infobox: {
                'Ký hiệu': 'AU (hoặc au)',
                'Chính xác bằng': '149.597.870,7 km',
                'Ánh sáng đi hết 1 AU': 'Khoảng 8 phút 19 giây',
                'Dùng để đo': 'Khoảng cách trong Hệ Mặt Trời',
            },
        },
        en: {
            title: 'Astronomical unit (AU)',
            summary: 'One astronomical unit (AU) is the average distance from Earth to the Sun, about 150 million km.',
            body: `Kilometres are fine for a trip to see your grandparents. Across the Solar System the numbers get too long to read. Neptune is about 4,500,000,000 km from the Sun. Writing **30 AU** is much neater.

## The best part: easy comparisons

Because 1 AU is Earth’s own distance, a number in AU tells you how many times farther away a place is.

| Planet | Distance from the Sun (AU) | Sunlight takes |
| --- | --- | --- |
| Mercury | 0.39 | About 3 minutes |
| Venus | 0.72 | About 6 minutes |
| Earth | 1 | About 8 minutes |
| Mars | 1.52 | About 13 minutes |
| Jupiter | 5.2 | About 43 minutes |
| Saturn | 9.5 | About 1 hour 20 minutes |
| Uranus | 19.2 | About 2 hours 40 minutes |
| Neptune | 30.1 | About 4 hours 10 minutes |

The table shows it clearly: the first four planets huddle together, while the four giants are spread far apart.

## Make a model

Let 1 AU be one big step of 1 metre. Earth is 1 metre from the Sun, Jupiter just over 5 metres, Neptune 30 metres. On this scale the nearest star is about 268 km away!

That is why distances to the stars are measured in [light-years](/wiki/space/light-year).

## On Game9K

The [Solar System map](/journey/system) gives every position in AU, with the Sun at zero. There are two views: one true to scale, and one that brings the far planets closer so they fit on the screen.
`,
            infobox: {
                'Symbol': 'AU (or au)',
                'Exactly': '149,597,870.7 km',
                'Light covers 1 AU in': 'About 8 minutes 19 seconds',
                'Used for': 'Distances inside the Solar System',
            },
        },
    },
    related: ['space/light-year', 'space/sun', 'space/orbit', 'space/perihelion', 'glossary/astronomical-unit'],
    sources: [
        { title: 'NASA · Cosmic Distances', url: 'https://science.nasa.gov/solar-system/cosmic-distances/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
        { title: 'NASA · Facts About Earth', url: 'https://science.nasa.gov/earth/facts/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
