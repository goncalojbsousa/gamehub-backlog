import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'events',
    slug: 'earth-perihelion-2027',
    text: {
        vi: {
            title: 'Trái Đất gần Mặt Trời nhất (03/01/2027)',
            summary: 'Sáng 03/01/2027, Trái Đất tới điểm gần Mặt Trời nhất trong năm, cách khoảng 147,1 triệu km.',
            body: `Quỹ đạo của Trái Đất không tròn hẳn mà hơi dẹt. Vì vậy mỗi năm có một lúc Trái Đất gần Mặt Trời nhất. Các nhà thiên văn gọi điểm đó là **cận nhật**. Năm 2027, Trái Đất tới cận nhật vào ngày 03/01.

## Gần hơn bao nhiêu?

| Thời điểm | Khoảng cách tới Mặt Trời |
| --- | --- |
| Cận nhật, 03/01/2027 | Khoảng 147,1 triệu km |
| Viễn nhật (xa nhất), 05/07/2027 | Khoảng 152,1 triệu km |

Chênh lệch khoảng 5 triệu km, chừng 3% khoảng cách.

## Gần Mặt Trời nhất, sao vẫn lạnh?

Vì mùa không do khoảng cách. Trục quay của Trái Đất nghiêng 23,4 độ. Tháng 1, nửa cầu Bắc ngả ra xa Mặt Trời nên nhận nắng xiên và ngày ngắn: đó là mùa đông. Cùng lúc ấy, nửa cầu Nam đang là mùa hè.

## Trên Game9K

- Giờ hẹn là **06:36** ngày 03/01/2027, giờ Việt Nam. Giờ này tính từ số liệu quỹ đạo của NASA JPL, sai số có thể tới 4 giờ.
- Mở cảnh 3D trong khoảng 10 phút trước hoặc sau giờ hẹn thì có huy hiệu "Tôi đã ở đó".
- Cùng ngày, chặng Theo ngôi sao của sự kiện Đêm Giáng Sinh mở ra.
- Muốn thử cách quỹ đạo hoạt động, bạn có thể chơi Chip Phóng Tàu.

Không cần nhìn lên Mặt Trời để tham gia, và đừng bao giờ nhìn thẳng vào Mặt Trời.
`,
            infobox: { 'Ngày': '03/01/2027', 'Giờ hẹn': '06:36 giờ Việt Nam', 'Khoảng cách': 'Khoảng 147,1 triệu km', 'Tên thiên văn': 'Cận nhật' },
        },
        en: {
            title: 'Earth closest to the Sun (3 January 2027)',
            summary: 'On 3 January 2027 Earth reaches the point of its orbit closest to the Sun, about 147.1 million km away.',
            body: `Earth's orbit is not a perfect circle but a slightly flattened one. So once a year there is a moment when Earth is closest to the Sun. Astronomers call that point **perihelion**. In 2027, Earth reaches it on 3 January.

## How much closer?

| Moment | Distance from the Sun |
| --- | --- |
| Perihelion, 3 January 2027 | About 147.1 million km |
| Aphelion (farthest), 5 July 2027 | About 152.1 million km |

The difference is about 5 million km, roughly 3% of the distance.

## Closest to the Sun, so why is it cold?

Because distance does not make the seasons. Earth's axis is tilted by 23.4 degrees. In January the northern half leans away from the Sun, so sunlight arrives at a slant and the days are short: winter. At the same time, it is summer in the southern half.

## On Game9K

- The appointment is **06:36** on 3 January 2027, Vietnam time. It is worked out from NASA JPL orbital data and may be off by up to 4 hours.
- Open the 3D scene within about 10 minutes either side to earn the "I was there" badge.
- On the same day, the Follow the star chapter of the Christmas Eve event opens.
- To play with how orbits work, try Chip's Orbit Launch.

You do not need to look at the Sun to take part, and you should never look straight at it.
`,
            infobox: { Date: '3 January 2027', Appointment: '06:36 Vietnam time (UTC+7)', Distance: 'About 147.1 million km', 'Name in astronomy': 'Perihelion' },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['events/sky-appointments', 'events/christmas-eve-2026', 'world/solar-system-journey'],
    sources: [{ title: 'NASA Science: Facts About Earth', url: 'https://science.nasa.gov/earth/facts/', accessed: '2026-12-24' }],
    updated: '2026-12-24',
} satisfies WikiPage;
