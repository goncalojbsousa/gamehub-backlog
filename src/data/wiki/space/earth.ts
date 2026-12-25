import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'earth',
    text: {
        vi: {
            title: 'Trái Đất',
            summary: 'Trái Đất là hành tinh thứ ba tính từ Mặt Trời, nơi duy nhất cho tới nay chúng ta biết có sự sống và có biển nước trên bề mặt.',
            body: `Trái Đất là hành tinh đá lớn nhất trong Hệ Mặt Trời và là hành tinh lớn thứ năm nói chung. Đây là nhà của mọi sinh vật mà chúng ta từng biết.

## Hành tinh nước

Biển và đại dương phủ khoảng 71% bề mặt và chứa 97% lượng nước của Trái Đất. Độ sâu trung bình là khoảng 3,6 km. Trái Đất vừa đủ xa Mặt Trời và có khí quyển vừa đủ dày, nên nước ở đây giữ được thể lỏng.

## Lớp áo khí

Không khí gồm khoảng 78% nitơ và 21% oxy, còn lại là các khí khác. Lớp khí này giữ ấm, cản bớt tia có hại và đốt cháy phần lớn mảnh đá nhỏ từ vũ trụ lao xuống. Những vệt sáng đó ta gọi là sao băng.

## Bên trong Trái Đất

| Lớp | Có gì | Dày khoảng |
| --- | --- | --- |
| Vỏ | Đá rắn | 30 km ở đất liền, 5 km dưới đáy biển |
| Lớp phủ | Đá nóng, dẻo | 2.900 km |
| Lõi ngoài | Sắt và niken lỏng | 2.300 km |
| Lõi trong | Sắt và niken rắn | Bán kính 1.221 km |

Lõi sắt chuyển động tạo ra từ trường. Nhờ đó kim la bàn chỉ hướng bắc, và ở gần hai cực có cực quang.

## Hai chuyển động cùng lúc

- **Tự quay** quanh trục tạo ra ngày và đêm. Ở xích đạo, mặt đất chạy khoảng 1.670 km mỗi giờ.
- **Quay quanh Mặt Trời** tạo ra một năm, với tốc độ khoảng 30 km mỗi giây.

Vì một năm dài hơn 365 ngày một chút, cứ bốn năm ta thường thêm một ngày 29 tháng 2. Còn trục nghiêng của Trái Đất tạo ra [các mùa](/wiki/space/seasons).

## Trên Game9K

- Trái Đất là chặng đầu tiên của Hành trình và là nhà của mọi con tàu.
- Trong Chip Thả Ghim Trái Đất, bạn đọc manh mối rồi tìm một nơi có thật trên bản đồ.
`,
            infobox: {
                'Cách Mặt Trời trung bình': '149,6 triệu km (1 AU)',
                'Bán kính trung bình': '6.371 km',
                'Một ngày': '24 giờ',
                'Tự quay một vòng (so với các sao)': '23 giờ 56 phút',
                'Một năm': 'Khoảng 365,25 ngày',
                'Vệ tinh đã biết': '1, là Mặt Trăng (tính tới ngày 24/12/2026)',
                'Nhiệt độ trung bình': 'Khoảng 15 °C',
                'Độ nghiêng trục': '23,44°',
            },
        },
        en: {
            title: 'Earth',
            summary: 'Earth is the third planet from the Sun and the only place we know so far that has life and seas of water on its surface.',
            body: `Earth is the largest rocky planet in the Solar System and the fifth largest planet overall. It is home to every living thing we have ever known.

## The water planet

Oceans cover about 71% of the surface and hold 97% of Earth’s water. On average they are about 3.6 km deep. Earth is just far enough from the Sun, and its air just thick enough, for water to stay liquid.

## A coat of air

Air is about 78% nitrogen and 21% oxygen, with small amounts of other gases. It keeps us warm, blocks much of the harmful radiation and burns up most of the small rocks that fall from space. Those streaks of light are meteors.

## Inside Earth

| Layer | What it is | About how thick |
| --- | --- | --- |
| Crust | Solid rock | 30 km under land, 5 km under the sea |
| Mantle | Hot, slowly flowing rock | 2,900 km |
| Outer core | Liquid iron and nickel | 2,300 km |
| Inner core | Solid iron and nickel | 1,221 km in radius |

The moving iron core creates a magnetic field. It turns compass needles north and gives us auroras near the poles.

## Two motions at once

- **Spinning** on its axis makes day and night. At the equator the ground moves at about 1,670 km an hour.
- **Going around the Sun** makes a year, at about 30 km every second.

A year is slightly longer than 365 days, so we usually add 29 February every four years. Earth’s tilted axis gives us [the seasons](/wiki/space/seasons).

## On Game9K

- Earth is the first stage of the Journey and the home of every ship.
- In Chip Pins the Planet you follow clues to a real place on the world map.
`,
            infobox: {
                'Average distance from the Sun': '149.6 million km (1 AU)',
                'Mean radius': '6,371 km',
                'One day': '24 hours',
                'One rotation (against the stars)': '23 hours 56 minutes',
                'One year': 'About 365.25 days',
                'Known moons': '1, the Moon (as of 24 December 2026)',
                'Average temperature': 'About 15 °C',
                'Axial tilt': '23.44°',
            },
        },
    },
    gameIds: ['g9k-earth-pin', 'g9k-orbit-launch'],
    related: ['space/moon', 'space/seasons', 'space/sun', 'space/perihelion', 'space/solstice-equinox', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Earth Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/earthfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Facts About Earth', url: 'https://science.nasa.gov/earth/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 2: Reference Systems', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter2-1/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
