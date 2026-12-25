import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'saturn',
    text: {
        vi: {
            title: 'Sao Thổ',
            summary: 'Sao Thổ là hành tinh khí khổng lồ có vành đai băng rực rỡ nhất, và là hành tinh có nhiều vệ tinh đã biết nhất Hệ Mặt Trời.',
            body: `Sao Thổ là hành tinh xa nhất mà người xưa thấy được bằng mắt thường. Nó gồm chủ yếu là hydro và heli, như Sao Mộc, và nhẹ tới mức khối lượng riêng còn nhỏ hơn nước.

## Vành đai làm bằng gì?

Vành đai không phải một tấm liền. Đó là hàng tỉ mảnh băng và đá, từ hạt bụi nhỏ tới tảng to bằng ngôi nhà. Mỗi mảnh tự đi theo quỹ đạo riêng.

Cả hệ vành đai trải ra tới 282.000 km từ hành tinh, nhưng các vành chính thường chỉ dày khoảng 10 m. Chúng có thể là phần còn lại của sao chổi, tiểu hành tinh hay mặt trăng bị lực hút của Sao Thổ xé vụn.

Vì trục nghiêng, có lúc ta nhìn thấy vành đai mở rộng, có lúc chỉ thấy cạnh mỏng của nó.

## Hai mặt trăng nổi tiếng

- **Titan** to hơn cả Sao Thủy và có khí quyển dày. Ở đó có mưa, sông và hồ, nhưng bằng khí metan lỏng.
- **Enceladus** nhỏ, phủ băng trắng. Từ các khe nứt, nước từ đại dương bên dưới phun ra không gian.

Cho tới nay chưa tìm thấy sự sống ở đó. NASA đang chuẩn bị **Dragonfly**, một thiết bị bay cánh quạt, để nghiên cứu hoá học trên Titan.

## Con tàu Cassini

Cassini là tàu đầu tiên bay quanh Sao Thổ, từ năm 2004 tới 2017. Tàu còn chụp rõ một luồng gió hình **lục giác** ở cực bắc, rộng khoảng 30.000 km.

## Trên Game9K

- Sao Thổ là chặng thứ 7 của Hành trình, hiện trên [Hệ Mặt Trời](/journey/system) với đủ vành đai.
- Trong Chip Phóng Tàu, bạn bay lại đường vòng qua Sao Kim, Trái Đất và Sao Mộc của Cassini.
`,
            infobox: {
                'Cách Mặt Trời trung bình': 'Khoảng 1,43 tỉ km (9,5 AU)',
                'Bán kính trung bình': '58.232 km (không tính vành đai)',
                'Một ngày': 'Khoảng 10,7 giờ',
                'Một năm': 'Khoảng 29,5 năm Trái Đất',
                'Vệ tinh đã biết': '293 (theo NASA, tính tới tháng 8/2026)',
                'Nhiệt độ gần đỉnh mây': 'Khoảng −140 °C',
                'Độ nghiêng trục': '26,73°',
            },
        },
        en: {
            title: 'Saturn',
            summary: 'Saturn is the gas giant with the brightest icy rings, and it has more known moons than any other planet in the Solar System.',
            body: `Saturn is the farthest planet people could see before telescopes. Like Jupiter it is mostly hydrogen and helium, and it is so light for its size that its density is lower than water’s.

## What are the rings made of?

The rings are not solid sheets. They are billions of pieces of ice and rock, from dust grains to chunks as big as a house. Every piece follows its own orbit.

The ring system reaches 282,000 km from the planet, yet the main rings are usually only about 10 m thick. They may be the remains of comets, asteroids or moons torn apart by Saturn’s gravity.

Because Saturn is tilted, we sometimes see the rings wide open and sometimes only their thin edge.

## Two famous moons

- **Titan** is bigger than Mercury and has a thick atmosphere. It has rain, rivers and lakes, but of liquid methane.
- **Enceladus** is small and covered in white ice. Water from an ocean below sprays into space through its cracks.

No life has been found there so far. NASA is preparing **Dragonfly**, a craft with rotors, to study the chemistry of Titan.

## The Cassini spacecraft

Cassini was the first spacecraft to orbit Saturn, from 2004 to 2017. It also took clear pictures of a **six-sided** jet stream at the north pole, about 30,000 km across.

## On Game9K

- Saturn is stage 7 of the Journey, shown with its rings on the [Solar System map](/journey/system).
- In Chip’s Orbit Launch you fly Cassini’s long way round, past Venus, Earth and Jupiter.
`,
            infobox: {
                'Average distance from the Sun': 'About 1.43 billion km (9.5 AU)',
                'Mean radius': '58,232 km (without the rings)',
                'One day': 'About 10.7 hours',
                'One year': 'About 29.5 Earth years',
                'Known moons': '293 (NASA, as of August 2026)',
                'Temperature near the cloud tops': 'About −140 °C',
                'Axial tilt': '26.73°',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/jupiter', 'space/uranus', 'space/gravity-assist', 'space/seasons', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Saturn Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/saturnfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Saturn: Facts', url: 'https://science.nasa.gov/saturn/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Moons of Saturn', url: 'https://science.nasa.gov/saturn/moons/', accessed: '2026-12-24' },
        { title: 'NASA · Dragonfly', url: 'https://science.nasa.gov/mission/dragonfly/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
