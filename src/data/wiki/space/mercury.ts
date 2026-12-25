import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'mercury',
    text: {
        vi: {
            title: 'Sao Thủy',
            summary: 'Sao Thủy là hành tinh nhỏ nhất và gần Mặt Trời nhất, đi một vòng quanh Mặt Trời chỉ trong 88 ngày Trái Đất.',
            body: `Sao Thủy là hành tinh đá nhỏ, chỉ to hơn Mặt Trăng một chút. Bề mặt của nó cũng đầy hố va chạm như Mặt Trăng.

## Hành tinh chạy nhanh nhất

Càng gần Mặt Trời, hành tinh càng phải chạy nhanh để không rơi vào. Sao Thủy đi trung bình 47 km mỗi giây, nhanh nhất trong tám hành tinh.

Đường đi của nó cũng là [quỹ đạo](/wiki/space/orbit) dẹt nhất. Lúc gần, nó cách Mặt Trời 46 triệu km. Lúc xa là gần 70 triệu km.

## Một ngày dài hơn một năm

Sao Thủy tự quay rất chậm. Nếu đứng ở đó và đợi từ trưa hôm nay tới trưa hôm sau, bạn phải chờ khoảng 176 ngày Trái Đất. Trong lúc ấy, hành tinh đã đi hai vòng quanh Mặt Trời, tức là hai năm của nó.

## Vừa nóng vừa lạnh

Sao Thủy gần như không có khí quyển để giữ nhiệt. Ban ngày nóng tới 430 °C, ban đêm lạnh xuống khoảng −180 °C.

Dù ở gần Mặt Trời nhất, Sao Thủy không phải hành tinh nóng nhất. Danh hiệu đó thuộc về [Sao Kim](/wiki/space/venus). Trong vài hố sâu ở hai cực, nơi nắng không bao giờ chiếu tới, có thể còn băng nước.

## Tàu nào đã tới?

- **Mariner 10** (NASA) bay ngang lần đầu năm 1974.
- **MESSENGER** (NASA) là tàu đầu tiên vào quỹ đạo Sao Thủy, năm 2011.
- **BepiColombo** (châu Âu và Nhật Bản) phóng năm 2018. Tháng 12/2026, hai tàu nhỏ của nó đã tách nhau và cùng bay quanh hành tinh. Việc đo đạc chính dự kiến bắt đầu từ tháng 4/2027.

## Trên Game9K

- Sao Thủy là chặng thứ 5 của Hành trình. Xem nó đang ở đâu trên [Hệ Mặt Trời](/journey/system).
- Chip Phóng Tàu có các chuyến kể lại đường bay của Mariner 10 và MESSENGER.
`,
            infobox: {
                'Cách Mặt Trời trung bình': '57,9 triệu km (0,39 AU)',
                'Bán kính trung bình': '2.439,7 km',
                'Một ngày (từ trưa tới trưa)': 'Khoảng 176 ngày Trái Đất',
                'Tự quay một vòng': 'Khoảng 59 ngày Trái Đất',
                'Một năm': '88 ngày Trái Đất',
                'Vệ tinh đã biết': '0 (tính tới ngày 24/12/2026)',
                'Nhiệt độ': 'Từ khoảng −180 °C ban đêm tới 430 °C ban ngày',
            },
        },
        en: {
            title: 'Mercury',
            summary: 'Mercury is the smallest planet and the closest to the Sun. It races around the Sun in just 88 Earth days.',
            body: `Mercury is a small rocky planet, only a little bigger than our Moon. Like the Moon, it is covered in impact craters.

## The fastest planet

The closer a planet is to the Sun, the faster it has to move to avoid falling in. Mercury averages 47 km every second, the fastest of the eight.

It also has the most stretched [orbit](/wiki/space/orbit). At its nearest it is 46 million km from the Sun; at its farthest, almost 70 million km.

## A day longer than a year

Mercury turns very slowly. If you stood there and waited from one noon to the next, it would take about 176 Earth days. In that time the planet goes around the Sun twice, so one Mercury day lasts two Mercury years.

## Hot and cold

Mercury has almost no atmosphere to hold heat. Days reach 430 °C and nights fall to about −180 °C.

It is the closest planet to the Sun, but not the hottest. That is [Venus](/wiki/space/venus). In some deep craters near the poles, where sunlight never reaches, there may even be water ice.

## Which spacecraft have been there?

- **Mariner 10** (NASA) made the first flyby in 1974.
- **MESSENGER** (NASA) was the first to orbit Mercury, in 2011.
- **BepiColombo** (Europe and Japan) launched in 2018. In December 2026 its two orbiters separated, and both now circle the planet. Routine science is planned to begin in April 2027.

## On Game9K

- Mercury is stage 5 of the Journey. See where it is right now on the [Solar System map](/journey/system).
- Chip’s Orbit Launch has missions that retell the flights of Mariner 10 and MESSENGER.
`,
            infobox: {
                'Average distance from the Sun': '57.9 million km (0.39 AU)',
                'Mean radius': '2,439.7 km',
                'One day (noon to noon)': 'About 176 Earth days',
                'One rotation': 'About 59 Earth days',
                'One year': '88 Earth days',
                'Known moons': '0 (as of 24 December 2026)',
                'Temperature': 'From about −180 °C at night to 430 °C by day',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/venus', 'space/sun', 'space/orbit', 'space/gravity-assist', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Mercury Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/mercuryfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Mercury: Facts', url: 'https://science.nasa.gov/mercury/facts/', accessed: '2026-12-24' },
        { title: 'ESA · BepiColombo', url: 'https://www.esa.int/missions/about-us/directorates/science/bepicolombo', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
