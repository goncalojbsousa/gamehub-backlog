import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'seasons',
    text: {
        vi: {
            title: 'Vì sao có các mùa?',
            summary: 'Trái Đất có các mùa vì trục của nó nghiêng 23,44°, không phải vì lúc gần lúc xa Mặt Trời.',
            body: `Hãy tưởng tượng Trái Đất là một con quay hơi nghiêng. Khi đi quanh Mặt Trời, nó luôn nghiêng về cùng một hướng trong không gian. Vì vậy có lúc nửa bắc ngả về phía Mặt Trời, có lúc nửa nam.

## Nghiêng thì khác gì?

Ở nửa đang ngả về phía Mặt Trời:

- **Nắng chiếu thẳng hơn.** Cùng một lượng nắng dồn vào vùng đất nhỏ hơn, nên nóng hơn. Bạn thử rọi đèn pin thẳng xuống bàn rồi rọi nghiêng, sẽ thấy ngay.
- **Ngày dài hơn đêm.** Mặt đất có nhiều giờ để nóng lên.

Đó là mùa hè. Cùng lúc ấy, nửa kia là mùa đông. Khi Hà Nội vào hè thì ở Úc là mùa đông.

## Không phải vì gần hay xa

Nhiều người nghĩ mùa hè là lúc Trái Đất gần Mặt Trời hơn. Thật ra Trái Đất gần Mặt Trời nhất vào đầu tháng 1, đúng lúc miền Bắc Việt Nam đang lạnh. Xem thêm [cận nhật và viễn nhật](/wiki/space/perihelion-aphelion).

## Ở Việt Nam

Cả nước ta nằm trong vùng nhiệt đới, nên mỗi năm có hai lần Mặt Trời lên đúng đỉnh đầu lúc trưa. Càng gần xích đạo, ngày và đêm càng ít thay đổi.

| Nơi | Ngày dài nhất (tháng 6) | Ngày ngắn nhất (tháng 12) |
| --- | --- | --- |
| Hà Nội | Hơn 13 giờ | Chưa tới 11 giờ |
| TP. Hồ Chí Minh | Gần 13 giờ | Khoảng 11 giờ rưỡi |

Vì vậy miền Bắc có mùa đông lạnh rõ hơn, còn miền Nam chủ yếu có mùa mưa và mùa khô.

## Mùa ở hành tinh khác

- [Sao Hỏa](/wiki/space/mars) nghiêng gần bằng Trái Đất nên cũng có bốn mùa, dài gần gấp đôi.
- Sao Thủy và Sao Kim gần như không nghiêng, nên gần như không có mùa.
- [Sao Thiên Vương](/wiki/space/uranus) nằm ngang. Mỗi mùa dài khoảng 21 năm.

## Trên Game9K

Bốn mốc bắt đầu các mùa thiên văn đều có trong [Hẹn giờ thiên văn](/events#astro). Trong Chip Thả Ghim Trái Đất, khí hậu là một manh mối để đoán nơi chốn.
`,
            infobox: {
                'Nguyên nhân': 'Trục Trái Đất nghiêng 23,44°',
                'Mùa hè ở bán cầu bắc': 'Khi nửa bắc ngả về phía Mặt Trời',
                'Hai bán cầu': 'Luôn ngược mùa nhau',
                'Mốc trong năm': 'Hai điểm phân, hai điểm chí',
            },
        },
        en: {
            title: 'Why are there seasons?',
            summary: 'Earth has seasons because its axis is tilted by 23.44°, not because it is sometimes nearer to the Sun.',
            body: `Picture Earth as a slightly tilted spinning top. As it travels around the Sun, it keeps leaning the same way in space. So for part of the year the northern half leans towards the Sun, and for part of the year the southern half does.

## What does the tilt change?

In the half that leans towards the Sun:

- **Sunlight arrives more directly.** The same light lands on a smaller patch of ground, so it gets hotter. Shine a torch straight down on a table, then at a slant, and you will see.
- **Days are longer than nights.** The ground has more hours to warm up.

That is summer. At the same moment the other half has winter. When it is summer in Hanoi, it is winter in Australia.

## It is not about being near or far

Many people think summer comes when Earth is closer to the Sun. In fact Earth is closest in early January, just when the north of Viet Nam is cold. See [perihelion and aphelion](/wiki/space/perihelion-aphelion).

## In Viet Nam

The whole country lies in the tropics, so twice a year the midday Sun stands straight overhead. The closer you are to the equator, the less day and night change.

| Place | Longest day (June) | Shortest day (December) |
| --- | --- | --- |
| Hanoi | More than 13 hours | Less than 11 hours |
| Ho Chi Minh City | Almost 13 hours | About 11 and a half hours |

So the north has a clearly colder winter, while the south mostly has a rainy season and a dry season.

## Seasons on other planets

- [Mars](/wiki/space/mars) is tilted almost like Earth and has four seasons too, each nearly twice as long.
- Mercury and Venus are barely tilted, so they have almost no seasons.
- [Uranus](/wiki/space/uranus) lies on its side. Each season lasts about 21 years.

## On Game9K

The four points that start the astronomical seasons are all in [Sky appointments](/events#astro). In Chip Pins the Planet, the climate is one of your clues.
`,
            infobox: {
                'Cause': 'Earth’s axis is tilted 23.44°',
                'Summer in the north': 'When the northern half leans towards the Sun',
                'The two hemispheres': 'Always have opposite seasons',
                'Turning points': 'Two equinoxes, two solstices',
            },
        },
    },
    gameIds: ['g9k-earth-pin'],
    related: ['space/earth', 'space/solstice-equinox', 'space/perihelion-aphelion', 'space/uranus'],
    sources: [
        { title: 'NASA · Facts About Earth', url: 'https://science.nasa.gov/earth/facts/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 2: Reference Systems', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/', accessed: '2026-12-24' },
        { title: 'NASA · Mars: Facts', url: 'https://science.nasa.gov/mars/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Uranus: Facts', url: 'https://science.nasa.gov/uranus/facts/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
