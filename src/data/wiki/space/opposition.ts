import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'opposition',
    text: {
        vi: {
            title: 'Xung đối',
            summary: 'Xung đối là lúc Trái Đất nằm giữa Mặt Trời và một hành tinh xa hơn. Đó là dịp tốt để ngắm hành tinh ấy.',
            body: `Trái Đất và các hành tinh giống những người chạy trên các làn đường khác nhau. Ta ở làn trong nên chạy nhanh hơn và thỉnh thoảng vượt một hành tinh ở làn ngoài. Lúc vượt chính là **xung đối**.

## Vì sao dễ ngắm?

- Hành tinh ở phía đối diện Mặt Trời, nên mọc lúc Mặt Trời lặn và ở trên trời gần như suốt đêm.
- Đó cũng là khoảng thời gian hành tinh gần Trái Đất nhất, nên sáng nhất.

Bạn không cần canh đúng phút. Vài tuần trước và sau đó vẫn ngắm tốt. Sao Hỏa, Sao Mộc và Sao Thổ nhìn được bằng mắt thường.

Sao Thủy và Sao Kim không bao giờ xung đối, vì chúng ở làn trong, gần Mặt Trời hơn ta.

## Bao lâu một lần?

| Hành tinh | Lặp lại sau khoảng | Lần tới trong năm 2027 (giờ Việt Nam) |
| --- | --- | --- |
| Sao Hỏa | 780 ngày | 19/2 |
| Sao Mộc | 399 ngày | 11/2 |
| Sao Thổ | 378 ngày | 18/10 |
| Sao Thiên Vương | 370 ngày | 30/11 |
| Sao Hải Vương | 367 ngày | 28/9 |

Hành tinh càng xa thì đi càng chậm, nên Trái Đất đuổi kịp sau hơn một năm một chút. Sao Hỏa đi nhanh gần bằng ta, nên phải đợi lâu hơn hẳn.

## Mỗi lần Sao Hỏa một khác

Quỹ đạo Sao Hỏa khá dẹt. Khi gần nhất, nó chỉ cách ta chưa tới 56 triệu km. Lần tháng 2/2027 thì cách khoảng 101 triệu km, nên trông nhỏ hơn những lần gần.

## Trên Game9K

Xung đối là sự kiện lớn trong [Hẹn giờ thiên văn](/events#astro). Trên [Hệ Mặt Trời](/journey/system), bạn thấy Mặt Trời, Trái Đất và hành tinh đó nằm gần như trên một đường thẳng.
`,
            infobox: {
                'Thứ tự thẳng hàng': 'Mặt Trời, Trái Đất, hành tinh',
                'Hành tinh có xung đối': 'Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương',
                'Ngắm được': 'Gần như suốt đêm',
                'Sao Hỏa lặp lại sau': 'Khoảng 780 ngày (gần 26 tháng)',
            },
        },
        en: {
            title: 'Opposition',
            summary: 'At opposition Earth lies between the Sun and a planet farther out. It is a great time to look at that planet.',
            body: `Earth and the planets are like runners in different lanes. We are in an inner lane, so we run faster and now and then overtake a planet in an outer lane. The moment we pass is **opposition**.

## Why is it a good time to look?

- The planet is on the opposite side of the sky from the Sun. It rises around sunset and stays up nearly all night.
- It is also about as close to Earth as it gets, so it looks brightest.

You do not need the exact minute. The weeks before and after are good too. Mars, Jupiter and Saturn are easy to see without a telescope.

Mercury and Venus are never at opposition, because they run in lanes closer to the Sun than ours.

## How often does it happen?

| Planet | Repeats after about | Date in 2027 (Viet Nam time) |
| --- | --- | --- |
| Mars | 780 days | 19 February |
| Jupiter | 399 days | 11 February |
| Saturn | 378 days | 18 October |
| Uranus | 370 days | 30 November |
| Neptune | 367 days | 28 September |

The farther a planet, the slower it moves, so Earth catches up again after just over a year. Mars moves almost as fast as we do, so the wait is much longer.

## Every Mars opposition is different

Mars has a fairly stretched orbit. At its very closest it is less than 56 million km away. In February 2027 it is about 101 million km away, so it looks smaller than at the best oppositions.

## On Game9K

Oppositions are big events in [Sky appointments](/events#astro). On the [Solar System map](/journey/system) you can see the Sun, Earth and the planet almost in a straight line.
`,
            infobox: {
                'Order in line': 'Sun, Earth, planet',
                'Planets that do this': 'Mars, Jupiter, Saturn, Uranus, Neptune',
                'Visible': 'Almost all night',
                'Mars repeats after': 'About 780 days (almost 26 months)',
            },
        },
    },
    related: ['space/mars', 'space/planet-parade', 'space/orbit', 'space/jupiter', 'glossary/opposition'],
    sources: [
        { title: 'NASA NSSDCA · Mars Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/marsfact.html', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Jupiter Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Saturn Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Uranus Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Neptune Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html', accessed: '2026-12-24' },
        { title: 'NASA · Planetary Alignments and Planet Parades', url: 'https://science.nasa.gov/solar-system/skywatching/planetary-alignments-and-planet-parades/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
