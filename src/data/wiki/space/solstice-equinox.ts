import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'solstice-equinox',
    text: {
        vi: {
            title: 'Xuân phân, hạ chí, thu phân, đông chí',
            summary: 'Bốn mốc thiên văn trong năm: hai lần ngày và đêm gần bằng nhau (điểm phân), một lần ngày dài nhất và một lần ngắn nhất (điểm chí).',
            body: `Trái Đất nghiêng về một hướng cố định khi đi quanh Mặt Trời. Vì vậy trong năm có bốn thời điểm đặc biệt.

## Bốn thời điểm

| Mốc | Mặt Trời ở đâu? | Ở bán cầu bắc |
| --- | --- | --- |
| Xuân phân | Thẳng trên xích đạo, đang đi lên phía bắc | Ngày và đêm gần bằng nhau |
| Hạ chí | Xa nhất về phía bắc | Ngày dài nhất năm |
| Thu phân | Thẳng trên xích đạo, đang đi xuống phía nam | Ngày và đêm gần bằng nhau |
| Đông chí | Xa nhất về phía nam | Ngày ngắn nhất năm |

Ở bán cầu nam thì ngược lại: tháng 12 mới là lúc ngày dài nhất.

**Phân** nghĩa là chia đều, ngày và đêm chia đôi. **Chí** nghĩa là tới tận cùng, Mặt Trời đi tới điểm xa nhất rồi quay lại.

## Là một thời điểm, không phải cả ngày

Mỗi mốc xảy ra vào đúng một phút, chung cho cả thế giới. Vì các nơi lệch múi giờ, ngày ghi trên lịch có thể khác nhau. Mỗi năm mốc cũng xê dịch vài giờ, do một năm dài hơn 365 ngày một chút.

Giờ Việt Nam, năm 2027:

- Xuân phân: 21/3, khoảng 03:26
- Hạ chí: 21/6, khoảng 21:10
- Thu phân: 23/9, khoảng 13:02
- Đông chí: 22/12, khoảng 09:42

## Ngày dài nhất có phải ngày nóng nhất?

Thường là không. Mặt đất và biển cần thời gian để nóng lên, giống nồi nước trên bếp. Vì thế ở nhiều nơi, nóng nhất là vài tuần sau hạ chí.

## Thử quan sát

Cắm một cây que thẳng đứng và đo bóng lúc giữa trưa, mỗi tháng một lần. Bạn sẽ thấy bóng dài ngắn thay đổi theo mùa. Ở Việt Nam, có ngày bóng gần như biến mất, vì Mặt Trời ở đúng đỉnh đầu.

## Trên Game9K

Cả bốn mốc đều có trong [Hẹn giờ thiên văn](/events#astro). Muốn hiểu vì sao trục nghiêng tạo ra mùa, đọc [Vì sao có các mùa?](/wiki/space/seasons).
`,
            infobox: {
                'Xuân phân': 'Khoảng 20–21/3',
                'Hạ chí': 'Khoảng 21/6',
                'Thu phân': 'Khoảng 22–23/9',
                'Đông chí': 'Khoảng 21–22/12',
                'Nguyên nhân': 'Trục Trái Đất nghiêng 23,44°',
            },
        },
        en: {
            title: 'Solstices and equinoxes',
            summary: 'Four turning points of the year: two equinoxes, when day and night are nearly equal, and two solstices, the longest and shortest days.',
            body: `Earth leans the same way all year as it goes around the Sun. That creates four special moments.

## The four moments

| Moment | Where is the Sun? | In the northern hemisphere |
| --- | --- | --- |
| March equinox | Straight above the equator, moving north | Day and night nearly equal |
| June solstice | As far north as it gets | Longest day of the year |
| September equinox | Straight above the equator, moving south | Day and night nearly equal |
| December solstice | As far south as it gets | Shortest day of the year |

In the southern hemisphere it is the other way round: the longest day comes in December.

**Equinox** means "equal night". **Solstice** means "the Sun stands still", because the Sun stops moving north or south before it turns back.

## A moment, not a whole day

Each one happens at a single minute, the same for the whole world. Time zones mean the calendar date can differ from place to place. The moment also shifts by a few hours every year, because a year is slightly longer than 365 days.

In Viet Nam time (UTC+7), 2027:

- March equinox: 21 March, about 03:26
- June solstice: 21 June, about 21:10
- September equinox: 23 September, about 13:02
- December solstice: 22 December, about 09:42

## Is the longest day the hottest?

Usually not. Land and sea need time to warm up, like a pot of water on the stove. In many places the hottest weather comes a few weeks after the solstice.

## Try it yourself

Stand a stick upright and measure its shadow at midday, once a month. The length changes with the seasons. In Viet Nam there are days when the shadow almost disappears, because the Sun is straight overhead.

## On Game9K

All four are in [Sky appointments](/events#astro). To find out how the tilt makes the seasons, read [Why are there seasons?](/wiki/space/seasons).
`,
            infobox: {
                'March equinox': 'About 20–21 March',
                'June solstice': 'About 21 June',
                'September equinox': 'About 22–23 September',
                'December solstice': 'About 21–22 December',
                'Cause': 'Earth’s axis is tilted 23.44°',
            },
        },
    },
    related: ['space/seasons', 'space/earth', 'space/perihelion', 'glossary/orbit'],
    sources: [
        { title: 'NASA · Facts About Earth', url: 'https://science.nasa.gov/earth/facts/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 2: Reference Systems', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
