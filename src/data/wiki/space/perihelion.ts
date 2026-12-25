import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'perihelion',
    text: {
        vi: {
            title: 'Cận nhật và viễn nhật',
            summary: 'Cận nhật là lúc Trái Đất gần Mặt Trời nhất, vào đầu tháng 1. Viễn nhật là lúc xa nhất, vào đầu tháng 7.',
            body: `[Quỹ đạo](/wiki/space/orbit) của Trái Đất không tròn hẳn mà hơi dẹt. Vì vậy trong một năm, có một lúc ta gần Mặt Trời nhất và một lúc xa nhất.

- **Cận nhật:** "cận" là gần, "nhật" là Mặt Trời.
- **Viễn nhật:** "viễn" là xa.

## Gần Mặt Trời hơn mà sao vẫn lạnh?

Cận nhật rơi vào đầu tháng 1, đúng mùa đông ở bán cầu bắc. Điều đó cho thấy khoảng cách không tạo ra mùa. Trục nghiêng của Trái Đất mới làm việc đó, xem [Vì sao có các mùa?](/wiki/space/seasons).

Lúc cận nhật, cả Trái Đất nhận nhiều nắng hơn lúc viễn nhật khoảng 7%. Nhưng việc nắng chiếu thẳng hay chiếu nghiêng ảnh hưởng tới nhiệt độ mạnh hơn nhiều.

## Nhanh và chậm

Khi ở gần Mặt Trời, Trái Đất chạy nhanh hơn một chút. Vì vậy ở bán cầu bắc, mùa đông ngắn hơn mùa hè vài ngày.

## Có nhìn thấy được không?

Không. Mặt Trời lúc cận nhật chỉ trông to hơn lúc viễn nhật khoảng 3%, mắt thường không nhận ra. Và nhớ đừng nhìn thẳng vào Mặt Trời để thử.

Các hành tinh khác cũng có cận nhật và viễn nhật. Sao Thủy chênh lệch nhiều nhất: từ 46 tới gần 70 triệu km.

## Khi nào?

| Năm | Cận nhật | Viễn nhật |
| --- | --- | --- |
| 2027 | 3/1 | 5/7 |
| 2028 | 5/1 | 4/7 |

Ngày theo giờ Việt Nam, tính bằng số liệu quỹ đạo NASA JPL mà Game9K dùng. Giờ có thể lệch vài tiếng.

## Trên Game9K

Cả hai mốc đều có trong [Hẹn giờ thiên văn](/events#astro). Mở cảnh 3D để xem Trái Đất ở điểm gần hay xa nhất trên quỹ đạo.
`,
            infobox: {
                'Cận nhật': 'Đầu tháng 1, cách khoảng 147,1 triệu km',
                'Viễn nhật': 'Đầu tháng 7, cách khoảng 152,1 triệu km',
                'Chênh lệch': 'Khoảng 5 triệu km (hơn 3%)',
                'Tốc độ Trái Đất': '30,29 km/s lúc gần nhất, 29,29 km/s lúc xa nhất',
            },
        },
        en: {
            title: 'Perihelion and aphelion',
            summary: 'Perihelion is when Earth is closest to the Sun, in early January. Aphelion is when it is farthest, in early July.',
            body: `Earth’s [orbit](/wiki/space/orbit) is not a perfect circle but slightly stretched. So once a year we are as close to the Sun as we get, and once a year as far.

- **Perihelion** comes from Greek words for "near" and "Sun".
- **Aphelion** means "away from the Sun".

## Closer to the Sun, so why is it cold?

Perihelion falls in early January, in the middle of the northern winter. That shows distance does not make the seasons. Earth’s tilt does: see [Why are there seasons?](/wiki/space/seasons).

At perihelion the whole Earth receives about 7% more sunlight than at aphelion. But whether sunlight falls straight down or at a slant matters far more for temperature.

## Fast and slow

Earth moves slightly faster when it is near the Sun. That is why the northern winter is a few days shorter than the northern summer.

## Can you see it?

No. The Sun looks only about 3% bigger at perihelion than at aphelion, too little to notice. And please do not look at the Sun to check.

Other planets have a perihelion and an aphelion too. Mercury’s differ the most: from 46 to almost 70 million km.

## When?

| Year | Perihelion | Aphelion |
| --- | --- | --- |
| 2027 | 3 January | 5 July |
| 2028 | 5 January | 4 July |

Dates are in Viet Nam time (UTC+7), worked out from the NASA JPL orbit data that Game9K uses. The hour may be off by a few hours.

## On Game9K

Both moments are in [Sky appointments](/events#astro). Open the 3D scene to see Earth at the nearest or farthest point of its orbit.
`,
            infobox: {
                'Perihelion': 'Early January, about 147.1 million km',
                'Aphelion': 'Early July, about 152.1 million km',
                'Difference': 'About 5 million km (just over 3%)',
                'Earth’s speed': '30.29 km/s at the nearest point, 29.29 km/s at the farthest',
            },
        },
    },
    related: ['space/seasons', 'space/orbit', 'space/earth', 'space/solstice-equinox', 'glossary/perihelion'],
    sources: [
        { title: 'NASA NSSDCA · Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 2: Reference Systems', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/', accessed: '2026-12-24' },
        { title: 'NASA · What Is an Orbit?', url: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
