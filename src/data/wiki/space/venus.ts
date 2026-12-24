import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'venus',
    text: {
        vi: {
            title: 'Sao Kim',
            summary: 'Sao Kim to gần bằng Trái Đất nhưng là hành tinh nóng nhất Hệ Mặt Trời, khoảng 464 °C, vì khí quyển dày giữ nhiệt lại.',
            body: `Sao Kim là hành tinh sáng nhất trên bầu trời của chúng ta. Chỉ Mặt Trời và Mặt Trăng sáng hơn. Người Việt gọi nó là **sao Mai** khi thấy lúc rạng sáng và **sao Hôm** khi thấy lúc chập tối. Cả hai là một hành tinh.

## Vì sao Sao Kim nóng nhất?

Sao Kim xa Mặt Trời hơn Sao Thủy, nhưng lại nóng hơn. Lý do nằm ở lớp khí quyển rất dày, với 96,5% là khí carbon dioxide (CO₂). Nắng lọt vào làm mặt đất nóng lên, còn hơi nóng thì khó thoát ra. Đó là **hiệu ứng nhà kính**, ở mức rất mạnh.

Nhiệt độ bề mặt đủ làm chì nóng chảy. Khí quyển đè xuống nặng gấp khoảng 92 lần ở Trái Đất, gần như lặn sâu 900 m dưới biển.

## Quay ngược và quay chậm

Sao Kim tự quay ngược chiều với phần lớn hành tinh. Ở đó, Mặt Trời mọc ở phía tây và lặn ở phía đông. Hành tinh này quay chậm tới mức một vòng tự quay (243 ngày) còn dài hơn một năm của nó (225 ngày).

Trục của Sao Kim gần như thẳng đứng, nên ở đó gần như không có [mùa](/wiki/space/seasons).

## Hàng xóm gần Trái Đất

Lúc gần nhất, Sao Kim cách Trái Đất khoảng 38 triệu km. Không hành tinh nào khác tới gần chúng ta hơn thế.

Khối lượng của nó bằng khoảng 82% Trái Đất, nên lực hút khá mạnh. Nhiều tàu vũ trụ ghé qua đây để [mượn lực hấp dẫn](/wiki/space/gravity-assist) và đổi hướng.

## Trên Game9K

- Sao Kim là chặng thứ 4 của Hành trình, có trên [Hệ Mặt Trời](/journey/system).
- Trong Chip Phóng Tàu, bạn lướt qua Sao Kim như Galileo và Cassini từng làm.
`,
            infobox: {
                'Cách Mặt Trời trung bình': '108,2 triệu km (0,72 AU)',
                'Bán kính trung bình': '6.051,8 km',
                'Một ngày (từ trưa tới trưa)': 'Khoảng 117 ngày Trái Đất',
                'Tự quay một vòng': 'Khoảng 243 ngày Trái Đất, quay ngược',
                'Một năm': 'Khoảng 225 ngày Trái Đất',
                'Vệ tinh đã biết': '0 (tính tới ngày 24/12/2026)',
                'Nhiệt độ': 'Khoảng 464 °C, ngày đêm gần như nhau',
            },
        },
        en: {
            title: 'Venus',
            summary: 'Venus is almost the size of Earth, yet it is the hottest planet in the Solar System at about 464 °C, because its thick air traps heat.',
            body: `Venus is the brightest planet in our sky. Only the Sun and the Moon outshine it. People once gave it two names, the morning star and the evening star, because it appears either before sunrise or after sunset. Both are the same planet.

## Why is Venus the hottest?

Venus is farther from the Sun than Mercury, yet hotter. The reason is its very thick atmosphere, 96.5% carbon dioxide (CO₂). Sunlight gets in and warms the ground, but the heat struggles to get out. This is the **greenhouse effect**, at an extreme level.

The surface is hot enough to melt lead. The air presses down about 92 times as hard as on Earth, much like being 900 m under the sea.

## Backwards and slow

Venus spins the opposite way to most planets. There, the Sun rises in the west and sets in the east. It turns so slowly that one rotation (243 days) takes longer than its year (225 days).

Its axis stands almost upright, so Venus has hardly any [seasons](/wiki/space/seasons).

## Earth’s neighbour

At its closest, Venus is about 38 million km from Earth. No other planet comes nearer.

Venus has about 82% of Earth’s mass, so its pull is strong. Many spacecraft pass by for a [gravity assist](/wiki/space/gravity-assist) to change course.

## On Game9K

- Venus is stage 4 of the Journey, and you can find it on the [Solar System map](/journey/system).
- In Chip’s Orbit Launch you swing past Venus the way Galileo and Cassini did.
`,
            infobox: {
                'Average distance from the Sun': '108.2 million km (0.72 AU)',
                'Mean radius': '6,051.8 km',
                'One day (noon to noon)': 'About 117 Earth days',
                'One rotation': 'About 243 Earth days, backwards',
                'One year': 'About 225 Earth days',
                'Known moons': '0 (as of 24 December 2026)',
                'Temperature': 'About 464 °C, nearly the same day and night',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/earth', 'space/mercury', 'space/seasons', 'space/gravity-assist', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Venus Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/venusfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Venus: Facts', url: 'https://science.nasa.gov/venus/venus-facts/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
