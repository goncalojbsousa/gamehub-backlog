import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'uranus',
    text: {
        vi: {
            title: 'Sao Thiên Vương',
            summary: 'Sao Thiên Vương là hành tinh băng khổng lồ màu xanh nhạt, nằm nghiêng tới mức gần như lăn quanh Mặt Trời.',
            body: `Sao Thiên Vương rộng gấp khoảng 4 lần Trái Đất. Đây là hành tinh đầu tiên được tìm ra nhờ kính thiên văn: William Herschel thấy nó năm 1781 và lúc đầu tưởng là sao chổi.

## Hành tinh nằm nghiêng

Trục của Trái Đất nghiêng hơn 23 độ. Trục của Sao Thiên Vương nghiêng tới gần 98 độ, nên nó như một quả bóng lăn trên đường đi. Có thể từ rất lâu trước, một thiên thể cỡ Trái Đất đã đâm vào và làm nó ngả.

Vì vậy [các mùa](/wiki/space/seasons) ở đây rất lạ. Mỗi cực có khoảng 21 năm liền có nắng, rồi 21 năm liền chìm trong bóng tối.

## Vì sao có màu xanh?

Khí quyển chủ yếu là hydro và heli, thêm một ít metan. Khí metan hút phần ánh sáng đỏ và để phần xanh phản chiếu lại.

Bên dưới là một lớp chất lỏng nóng và đặc gồm nước, metan và amoniac. Các nhà khoa học gọi những chất đó là "băng", dù chúng rất nóng. Vì thế Sao Thiên Vương thuộc nhóm **hành tinh băng khổng lồ**.

## Vành đai và mặt trăng

Sao Thiên Vương có 13 vành đai mờ. Các mặt trăng được đặt tên theo nhân vật trong tác phẩm của Shakespeare và Alexander Pope, như Titania, Oberon và Miranda.

## Mới có một vị khách

Tới nay, chỉ tàu **Voyager 2** từng ghé qua, ngày 24/1/1986. Mọi ảnh chụp gần của hành tinh này đều từ chuyến đó.

## Trên Game9K

- Sao Thiên Vương là chặng thứ 8 của Hành trình, có trên [Hệ Mặt Trời](/journey/system).
- Trong Chip Phóng Tàu có chuyến "gặp Sao Thiên Vương" theo đường của Voyager 2.
`,
            infobox: {
                'Cách Mặt Trời trung bình': 'Khoảng 2,87 tỉ km (19,2 AU)',
                'Bán kính trung bình': '25.362 km',
                'Một ngày': 'Khoảng 17,2 giờ, quay ngược',
                'Một năm': 'Khoảng 84 năm Trái Đất',
                'Vệ tinh đã biết': '29 (theo NASA, tính tới tháng 8/2026)',
                'Nhiệt độ gần đỉnh mây': 'Khoảng −195 °C',
                'Độ nghiêng trục': '97,77°',
            },
        },
        en: {
            title: 'Uranus',
            summary: 'Uranus is a pale blue ice giant that lies so far over on its side that it almost rolls around the Sun.',
            body: `Uranus is about four times as wide as Earth. It was the first planet found with a telescope: William Herschel spotted it in 1781 and at first took it for a comet.

## The planet on its side

Earth’s axis leans a little over 23 degrees. The axis of Uranus leans almost 98 degrees, so it travels like a rolling ball. Long ago, an Earth-sized body may have struck it and knocked it over.

That makes for very strange [seasons](/wiki/space/seasons). Each pole gets about 21 years of sunlight, then 21 years of darkness.

## Why is it blue?

The atmosphere is mostly hydrogen and helium with a little methane. Methane absorbs the red part of sunlight and lets the blue-green part bounce back.

Below lies a hot, dense fluid of water, methane and ammonia. Scientists call these materials "ices", even when they are very hot. That is why Uranus is known as an **ice giant**.

## Rings and moons

Uranus has 13 faint rings. Its moons are named after characters from Shakespeare and Alexander Pope, such as Titania, Oberon and Miranda.

## Only one visitor so far

Only **Voyager 2** has ever been there, on 24 January 1986. Every close-up picture of the planet comes from that flyby.

## On Game9K

- Uranus is stage 8 of the Journey, and you can find it on the [Solar System map](/journey/system).
- Chip’s Orbit Launch has a mission to Uranus along Voyager 2’s path.
`,
            infobox: {
                'Average distance from the Sun': 'About 2.87 billion km (19.2 AU)',
                'Mean radius': '25,362 km',
                'One day': 'About 17.2 hours, backwards',
                'One year': 'About 84 Earth years',
                'Known moons': '29 (NASA, as of August 2026)',
                'Temperature near the cloud tops': 'About −195 °C',
                'Axial tilt': '97.77°',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/neptune', 'space/saturn', 'space/seasons', 'space/gravity-assist', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Uranus Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/uranusfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Uranus: Facts', url: 'https://science.nasa.gov/uranus/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Moons of Uranus', url: 'https://science.nasa.gov/uranus/moons/', accessed: '2026-12-24' },
        { title: 'NASA · Voyager 2', url: 'https://science.nasa.gov/mission/voyager/voyager-2/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
