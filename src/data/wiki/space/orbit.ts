import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'orbit',
    text: {
        vi: {
            title: 'Quỹ đạo',
            summary: 'Quỹ đạo là đường đi lặp lại của một vật quanh một vật khác trong không gian, như Trái Đất đi quanh Mặt Trời.',
            body: `Vật bay trên quỹ đạo gọi là **vệ tinh**. Mặt Trăng là vệ tinh tự nhiên. Trạm Vũ trụ Quốc tế là vệ tinh nhân tạo.

## Vì sao không rơi xuống?

Thật ra nó vẫn đang rơi! Hãy tưởng tượng bạn ném một quả bóng. Bóng bay tới trước, đồng thời rơi xuống. Ném mạnh hơn thì bóng rơi xa hơn. Nếu ném cực mạnh, mặt đất cong đi cũng nhanh như bóng rơi xuống, và bóng cứ bay vòng mãi.

Quỹ đạo là sự cân bằng của hai điều:

- vật luôn muốn bay thẳng;
- [trọng lực](/wiki/space/gravity) luôn kéo nó vào trong.

Chậm quá thì vật rơi xuống. Nhanh quá thì nó bay đi luôn. Tốc độ để rời hẳn Trái Đất là 11,2 km mỗi giây.

## Ba định luật của Kepler

Đầu thế kỷ 17, Johannes Kepler tìm ra ba quy luật từ số liệu quan sát Sao Hỏa:

1. Hành tinh đi theo hình elip, và Mặt Trời không nằm ở chính giữa.
2. Ở gần Mặt Trời thì hành tinh đi nhanh, ở xa thì đi chậm.
3. Càng xa Mặt Trời, một vòng càng lâu. Sao Thủy mất 88 ngày, Sao Hải Vương mất khoảng 165 năm.

Sau đó Isaac Newton giải thích vì sao: tất cả là do lực hấp dẫn.

## Khi có ba vật

Hai vật kéo nhau thì tính được đường đi bằng công thức. Thêm vật thứ ba, không còn công thức chung nào cho mọi trường hợp. Máy tính phải tính từng bước nhỏ.

## Trên Game9K

- [Phòng thí nghiệm quỹ đạo](/journey/system/lab): kéo một vật ra chỗ khác rồi xem ba vật quay quanh nhau thế nào.
- Chip Phóng Tàu: chọn hướng và lực để tàu bay cong quanh các hành tinh.
- [Hệ Mặt Trời](/journey/system): xem các quỹ đạo thật, tính theo số liệu của NASA JPL.
`,
            infobox: {
                'Hình dạng': 'Hình elip, giống hình tròn hơi dẹt',
                'Trái Đất quanh Mặt Trời': '365,25 ngày, khoảng 30 km mỗi giây',
                'Mặt Trăng quanh Trái Đất': '27,3 ngày, khoảng 1 km mỗi giây',
                'Trạm vũ trụ quanh Trái Đất': 'Khoảng 90 phút',
            },
        },
        en: {
            title: 'Orbit',
            summary: 'An orbit is the repeating path of one object around another in space, like Earth travelling around the Sun.',
            body: `Something in orbit is called a **satellite**. The Moon is a natural satellite. The International Space Station is an artificial one.

## Why doesn’t it fall down?

It is falling! Imagine throwing a ball. It moves forward and drops at the same time. Throw harder and it lands farther away. Throw incredibly hard, and the ground curves away as fast as the ball drops, so the ball keeps going round.

An orbit is a balance between two things:

- an object always tries to move in a straight line;
- [gravity](/wiki/space/gravity) always pulls it inwards.

Too slow, and it falls. Too fast, and it flies away. The speed needed to leave Earth for good is 11.2 km a second.

## Kepler’s three laws

In the early 1600s Johannes Kepler found three rules in measurements of Mars:

1. Planets move in ellipses, and the Sun is not at the exact centre.
2. A planet moves faster near the Sun and slower far from it.
3. The farther from the Sun, the longer one trip takes. Mercury needs 88 days, Neptune about 165 years.

Later Isaac Newton explained why: it is all the work of gravity.

## When there are three bodies

With two bodies, a formula gives the path. Add a third, and no single formula covers every case. Computers have to work it out in small steps.

## On Game9K

- [Orbit lab](/journey/system/lab): drag a body to a new place and watch how three bodies move around each other.
- Chip’s Orbit Launch: choose the direction and power so your ship curves around planets.
- [Solar System map](/journey/system): see the real orbits, worked out from NASA JPL data.
`,
            infobox: {
                'Shape': 'An ellipse, like a slightly squashed circle',
                'Earth around the Sun': '365.25 days, about 30 km a second',
                'Moon around Earth': '27.3 days, about 1 km a second',
                'Space station around Earth': 'About 90 minutes',
            },
        },
    },
    gameIds: ['g9k-orbit-launch', 'g9k-time-train'],
    related: ['space/gravity', 'space/gravity-assist', 'space/perihelion', 'space/moon', 'glossary/orbit'],
    sources: [
        { title: 'NASA · What Is an Orbit?', url: 'https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-an-orbit/', accessed: '2026-12-24' },
        { title: 'NASA · Orbits and Kepler’s Laws', url: 'https://science.nasa.gov/solar-system/orbits-and-keplers-laws/', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 3: Gravity and Mechanics', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter3-1/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
