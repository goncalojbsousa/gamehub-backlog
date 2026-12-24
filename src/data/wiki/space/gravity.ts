import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'gravity',
    text: {
        vi: {
            title: 'Trọng lực và lực hấp dẫn',
            summary: 'Lực hấp dẫn là lực kéo mọi vật có khối lượng lại gần nhau. Trọng lực là lực đó khi một hành tinh kéo bạn xuống mặt đất.',
            body: `Mọi vật đều hút nhau: bạn, quả táo, Trái Đất. Vật càng nặng thì hút càng mạnh. Quả táo rơi xuống vì Trái Đất nặng hơn nó rất nhiều.

## Hai quy tắc dễ nhớ

- **Nặng hơn thì hút mạnh hơn.** Vì thế Mặt Trời giữ được cả Hệ Mặt Trời.
- **Xa hơn thì hút yếu đi rất nhanh.** Xa gấp đôi, lực chỉ còn một phần tư.

Isaac Newton nêu quy luật này trong một cuốn sách in năm 1687. Cùng một lực làm quả táo rơi và giữ Mặt Trăng bay quanh Trái Đất.

## Nếu bạn nặng 30 kg ở Trái Đất

Chiếc cân mang từ nhà đi sẽ chỉ khoảng:

| Nơi | Trọng lực (m/s²) | Cân chỉ |
| --- | --- | --- |
| Sao Diêm Vương | 0,6 | 2 kg |
| Mặt Trăng | 1,6 | 5 kg |
| Sao Thủy, Sao Hỏa | 3,7 | 11 kg |
| Sao Thiên Vương | 8,7 | 27 kg |
| Sao Kim | 8,9 | 27 kg |
| Sao Thổ | 9,0 | 28 kg |
| Trái Đất | 9,8 | 30 kg |
| Sao Hải Vương | 11,0 | 34 kg |
| Sao Mộc | 23,1 | 71 kg |

Lượng chất trong người bạn, tức là **khối lượng**, không hề đổi. Chỉ lực kéo xuống thay đổi. Bốn hành tinh khổng lồ không có mặt đất, nên con số được tính ở gần đỉnh mây.

## Vì sao phi hành gia lơ lửng?

Không phải vì hết trọng lực. Ở độ cao của Trạm Vũ trụ Quốc tế, lực hút vẫn bằng khoảng 90% ở mặt đất. Phi hành gia và trạm cùng rơi tự do quanh Trái Đất, nên họ trôi nổi bên trong. Đó cũng là cách một [quỹ đạo](/wiki/space/orbit) hoạt động.

## Trên Game9K

- Chip Phóng Tàu là trò chơi về lực hấp dẫn: bay sát hành tinh nặng thì đường bay cong nhiều.
- Đoàn Tàu Thời Gian có toa "Định luật Newton" năm 1687.
`,
            infobox: {
                'Ở Trái Đất': '9,8 m/s²',
                'Ở Mặt Trăng': '1,6 m/s²',
                'Ở Sao Mộc (gần đỉnh mây)': '23,1 m/s²',
                'Phụ thuộc vào': 'Khối lượng và khoảng cách',
            },
        },
        en: {
            title: 'Gravity',
            summary: 'Gravity is the pull between everything that has mass. It keeps your feet on the ground and the planets around the Sun.',
            body: `Everything pulls on everything else: you, an apple, the Earth. The heavier something is, the harder it pulls. An apple falls because Earth is so much heavier than the apple.

## Two simple rules

- **Heavier things pull harder.** That is how the Sun holds the whole Solar System.
- **The pull fades quickly with distance.** Twice as far away, it is only a quarter as strong.

Isaac Newton set out this rule in a book printed in 1687. The same force that drops an apple keeps the Moon going around Earth.

## If you weigh 30 kg on Earth

Bathroom scales brought from home would read about:

| Place | Gravity (m/s²) | Scales read |
| --- | --- | --- |
| Pluto | 0.6 | 2 kg |
| The Moon | 1.6 | 5 kg |
| Mercury, Mars | 3.7 | 11 kg |
| Uranus | 8.7 | 27 kg |
| Venus | 8.9 | 27 kg |
| Saturn | 9.0 | 28 kg |
| Earth | 9.8 | 30 kg |
| Neptune | 11.0 | 34 kg |
| Jupiter | 23.1 | 71 kg |

The amount of stuff in you, your **mass**, never changes. Only the pull does. The four giant planets have no ground, so their figures are for a level near the cloud tops.

## Why do astronauts float?

Not because gravity is gone. At the height of the International Space Station it is still about 90% as strong as on the ground. The astronauts and the station are falling around Earth together, so everyone floats inside. That is also how an [orbit](/wiki/space/orbit) works.

## On Game9K

- Chip’s Orbit Launch is all about gravity: pass close to a heavy planet and your path bends a lot.
- The Time Train has a "Newton’s laws" wagon for 1687.
`,
            infobox: {
                'On Earth': '9.8 m/s²',
                'On the Moon': '1.6 m/s²',
                'On Jupiter (near the cloud tops)': '23.1 m/s²',
                'Depends on': 'Mass and distance',
            },
        },
    },
    gameIds: ['g9k-orbit-launch', 'g9k-time-train'],
    related: ['space/orbit', 'space/gravity-assist', 'space/moon', 'space/jupiter', 'glossary/gravity'],
    sources: [
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
        { title: 'NASA · What Is Microgravity?', url: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 3: Gravity and Mechanics', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter3-1/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Sun Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
