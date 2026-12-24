import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'jupiter',
    text: {
        vi: {
            title: 'Sao Mộc',
            summary: 'Sao Mộc là hành tinh lớn nhất Hệ Mặt Trời, một quả cầu khí khổng lồ rộng gấp 11 lần Trái Đất, có cơn bão to hơn cả Trái Đất.',
            body: `Sao Mộc nặng hơn gấp đôi mọi hành tinh khác cộng lại. Nó quay nhanh nhất Hệ Mặt Trời: chưa tới 10 giờ là hết một ngày.

## Hành tinh không có mặt đất

Sao Mộc gồm chủ yếu là hydro và heli, giống Mặt Trời. Càng xuống sâu, khí càng bị nén chặt rồi thành chất lỏng. Tàu vũ trụ không có chỗ để đáp.

Các dải sáng và tối là mây amoniac và nước lạnh giá, bị gió thổi theo hai hướng ngược nhau. **Vết Đỏ Lớn** là một cơn bão to hơn cả Trái Đất, đã được quan sát hàng trăm năm.

## Bốn mặt trăng của Galileo

Năm 1610, Galileo hướng kính thiên văn về Sao Mộc và thấy bốn chấm sáng đổi chỗ quanh nó. Đó là bằng chứng rằng không phải mọi thứ đều quay quanh Trái Đất.

| Mặt trăng | Điều đặc biệt |
| --- | --- |
| Io | Nhiều núi lửa hoạt động nhất Hệ Mặt Trời |
| Europa | Vỏ băng, bên dưới có thể là đại dương nước mặn |
| Ganymede | Mặt trăng lớn nhất, to hơn cả Sao Thủy |
| Callisto | Bề mặt cổ, đầy hố va chạm |

Số vệ tinh được công nhận vẫn đang tăng, vì kính thiên văn ngày càng tìm được những vệ tinh nhỏ.

## Europa có sự sống không?

**Chưa ai biết, và cho tới nay chưa tìm thấy.** Các nhà khoa học quan tâm vì dưới lớp băng của Europa có thể có nhiều nước hơn mọi đại dương trên Trái Đất. Hai tàu đang trên đường tới:

- **Europa Clipper** (NASA) phóng tháng 10/2024, dự kiến tới Sao Mộc tháng 4/2030. Tàu sẽ xem Europa có điều kiện phù hợp cho sự sống hay không.
- **Juice** (châu Âu) sẽ nghiên cứu Ganymede, Callisto và Europa.

## Trên Game9K

- Sao Mộc là chặng thứ 6 của Hành trình.
- Trong Chip Phóng Tàu, Sao Mộc bẻ lái mạnh nhất vì nặng nhất. Đoàn Tàu Thời Gian có toa "Mặt trăng Sao Mộc" năm 1610.
`,
            infobox: {
                'Cách Mặt Trời trung bình': '778,5 triệu km (5,2 AU)',
                'Bán kính trung bình': '69.911 km',
                'Một ngày': 'Khoảng 9,9 giờ',
                'Một năm': 'Khoảng 11,9 năm Trái Đất',
                'Vệ tinh đã biết': '115 (tính tới ngày 24/12/2026)',
                'Nhiệt độ gần đỉnh mây': 'Khoảng −110 °C',
                'Có vành đai không?': 'Có, mỏng và tối',
            },
        },
        en: {
            title: 'Jupiter',
            summary: 'Jupiter is the largest planet in the Solar System, a giant ball of gas 11 times as wide as Earth, with a storm bigger than our whole planet.',
            body: `Jupiter is more than twice as heavy as all the other planets together. It also spins the fastest: a day there lasts less than 10 hours.

## A planet with no ground

Jupiter is mostly hydrogen and helium, like the Sun. Deeper down the gas is squeezed until it becomes liquid. A spacecraft would have nowhere to land.

The light and dark stripes are icy clouds of ammonia and water, blown in opposite directions by the wind. The **Great Red Spot** is a storm bigger than Earth that people have watched for hundreds of years.

## Galileo’s four moons

In 1610 Galileo pointed a telescope at Jupiter and saw four dots changing places around it. It was proof that not everything circles Earth.

| Moon | What makes it special |
| --- | --- |
| Io | The most active volcanoes in the Solar System |
| Europa | An icy shell, perhaps with a salty ocean below |
| Ganymede | The largest moon, bigger than Mercury |
| Callisto | An ancient surface full of craters |

The number of recognised moons is still growing as telescopes pick out smaller ones.

## Is there life on Europa?

**Nobody knows, and none has been found so far.** Scientists are interested because there may be more water under Europa’s ice than in all of Earth’s oceans. Two spacecraft are on their way:

- **Europa Clipper** (NASA) launched in October 2024 and should reach Jupiter in April 2030. It will check whether Europa has conditions suitable for life.
- **Juice** (Europe) will study Ganymede, Callisto and Europa.

## On Game9K

- Jupiter is stage 6 of the Journey.
- In Chip’s Orbit Launch, Jupiter bends your path the most because it is the heaviest. The Time Train has a "Moons of Jupiter" wagon for 1610.
`,
            infobox: {
                'Average distance from the Sun': '778.5 million km (5.2 AU)',
                'Mean radius': '69,911 km',
                'One day': 'About 9.9 hours',
                'One year': 'About 11.9 Earth years',
                'Known moons': '115 (as of 24 December 2026)',
                'Temperature near the cloud tops': 'About −110 °C',
                'Rings?': 'Yes, thin and dark',
            },
        },
    },
    gameIds: ['g9k-orbit-launch', 'g9k-time-train'],
    related: ['space/saturn', 'space/asteroid-belt', 'space/gravity-assist', 'space/opposition', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Jupiter Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Jupiter: Facts', url: 'https://science.nasa.gov/jupiter/jupiter-facts/', accessed: '2026-12-24' },
        { title: 'NASA · Moons of Jupiter', url: 'https://science.nasa.gov/jupiter/jupiter-moons/', accessed: '2026-12-24' },
        { title: 'NASA · Europa Clipper', url: 'https://science.nasa.gov/mission/europa-clipper/', accessed: '2026-12-24' },
        { title: 'ESA · Juice', url: 'https://www.esa.int/missions/about-us/directorates/science/juice', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
