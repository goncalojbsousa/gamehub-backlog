import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'events',
    slug: 'mars-opposition-2027',
    text: {
        vi: {
            title: 'Sao Hỏa xung đối (19/02/2027)',
            summary: 'Ngày 19/02/2027, Sao Hỏa nằm ngược hướng Mặt Trời, cách Trái Đất khoảng 101 triệu km và sáng gần như suốt đêm.',
            body: `Ngày 19/02/2027, Trái Đất đi vào giữa Mặt Trời và Sao Hỏa. Sao Hỏa mọc vào khoảng lúc Mặt Trời lặn, lên cao lúc nửa đêm và lặn vào khoảng lúc bình minh. Đó là lúc **xung đối**.

## Hơn hai năm một lần

Trái Đất đi quanh Mặt Trời nhanh hơn Sao Hỏa, nên cứ khoảng 26 tháng lại đuổi kịp một lần. Lần trước là tháng 1/2025. Lần sau là tháng 3/2029.

## Không phải lần nào cũng gần như nhau

Quỹ đạo của Sao Hỏa khá dẹt, nên khoảng cách mỗi lần một khác:

| Lần xung đối | Khoảng cách tới Trái Đất |
| --- | --- |
| Tháng 1/2025 | Khoảng 96 triệu km |
| Tháng 2/2027 | Khoảng 101 triệu km |
| Tháng 9/2035 | Khoảng 57 triệu km |

Năm 2027 là một lần khá xa. Sao Hỏa vẫn dễ thấy bằng mắt thường: một chấm sáng màu cam, ít nhấp nháy.

Các khoảng cách trên do Game9K tính từ số liệu quỹ đạo của NASA JPL.

## Vài điều về Sao Hỏa

- Bán kính khoảng 3.390 km, bằng chừng một nửa Trái Đất.
- Một ngày dài 24,6 giờ, gần giống Trái Đất.
- Một năm dài 687 ngày Trái Đất.
- Trục nghiêng 25 độ nên Sao Hỏa cũng có mùa.

## Trên Game9K

- Giờ hẹn là **22:42** ngày 19/02/2027, giờ Việt Nam, sai số có thể tới 90 phút.
- Mở cảnh 3D trong khoảng 10 phút trước hoặc sau giờ hẹn thì có huy hiệu "Tôi đã ở đó".
- Đây là sự kiện lớn: nhóm đang ở chặng Trái Đất được nhân đôi XP nhóm trong ngày.
`,
            infobox: { 'Ngày': '19/02/2027', 'Giờ hẹn': '22:42 giờ Việt Nam', 'Khoảng cách tới Trái Đất': 'Khoảng 101 triệu km', 'Nhìn bằng mắt thường': 'Được' },
        },
        en: {
            title: 'Mars at opposition (19 February 2027)',
            summary: 'On 19 February 2027 Mars is opposite the Sun, about 101 million km from Earth, and in the sky nearly all night.',
            body: `On 19 February 2027, Earth passes between the Sun and Mars. Mars rises around sunset, stands high at midnight and sets around dawn. This is **opposition**.

## Once every two years or so

Earth goes around the Sun faster than Mars, so it catches up about every 26 months. The last time was January 2025. The next is March 2029.

## Not always equally close

The orbit of Mars is noticeably flattened, so the distance is different each time:

| Opposition | Distance from Earth |
| --- | --- |
| January 2025 | About 96 million km |
| February 2027 | About 101 million km |
| September 2035 | About 57 million km |

2027 is one of the more distant ones. Mars is still easy to see with the naked eye: an orange point of light that hardly twinkles.

Game9K worked out these distances from NASA JPL orbital data.

## A few facts about Mars

- Its radius is about 3,390 km, around half that of Earth.
- A day lasts 24.6 hours, much like ours.
- A year lasts 687 Earth days.
- Its axis is tilted by 25 degrees, so Mars has seasons too.

## On Game9K

- The appointment is **22:42** on 19 February 2027, Vietnam time, and may be off by up to 90 minutes.
- Open the 3D scene within about 10 minutes either side to earn the "I was there" badge.
- This is a big event: groups at the Earth stage earn double group XP that day.
`,
            infobox: { Date: '19 February 2027', Appointment: '22:42 Vietnam time (UTC+7)', 'Distance from Earth': 'About 101 million km', 'Naked eye': 'Yes' },
        },
    },
    related: ['events/jupiter-opposition-2027', 'events/planet-parade-february-2027', 'events/sky-appointments'],
    sources: [{ title: 'NASA Science: Mars Facts', url: 'https://science.nasa.gov/mars/facts/', accessed: '2026-12-24' }],
    updated: '2026-12-24',
} satisfies WikiPage;
