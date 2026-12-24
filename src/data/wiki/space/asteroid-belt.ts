import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'asteroid-belt',
    text: {
        vi: {
            title: 'Vành đai tiểu hành tinh',
            summary: 'Vành đai tiểu hành tinh là vùng giữa Sao Hỏa và Sao Mộc, nơi hàng triệu khối đá còn sót lại từ thời Hệ Mặt Trời mới hình thành.',
            body: `Tiểu hành tinh là những khối đá hoặc kim loại quay quanh Mặt Trời. Phần lớn có hình méo mó và đầy hố, vì chúng quá nhỏ để lực hấp dẫn nặn thành hình tròn.

## Vì sao ở đó không có hành tinh?

Khi Hệ Mặt Trời còn non trẻ, đá và bụi ở vùng này cũng đang gom lại. Nhưng lực hút của [Sao Mộc](/wiki/space/jupiter) ở gần đó quá mạnh, khuấy chúng lên. Chúng va vào nhau rồi vỡ, thay vì dính lại thành một hành tinh.

Đây không phải mảnh vỡ của một hành tinh lớn. Gộp tất cả lại cũng chưa nặng bằng Mặt Trăng.

## Có chật chội như trong phim không?

Không. Vành đai rất rộng, nên các khối đá cách nhau rất xa. Nhiều tàu vũ trụ đã bay xuyên qua an toàn.

## Những thiên thể nổi tiếng

- **Ceres** chiếm khoảng một phần tư khối lượng cả vành đai. Nó đủ to để tròn, nên được gọi là hành tinh lùn. Giuseppe Piazzi tìm ra nó năm 1801.
- **Vesta** là tiểu hành tinh lớn nhất, rộng khoảng 530 km.
- **Psyche** chứa nhiều kim loại. Một tàu cùng tên của NASA phóng năm 2023, dự kiến tới nơi năm 2029.

Tàu **Dawn** của NASA đã bay quanh cả Vesta và Ceres.

## Tiểu hành tinh gần Trái Đất

Một số ít bị kéo lệch và đi vào vùng gần chúng ta. NASA theo dõi chúng mỗi ngày. Theo các nhà khoa học của NASA, khó có tiểu hành tinh nào đủ lớn để gây thiệt hại rộng đâm vào Trái Đất trong ít nhất 100 năm tới.

Năm 2022, tàu DART cố ý đâm vào tiểu hành tinh nhỏ Dimorphos và đã làm đường đi của nó thay đổi. Đó là lần tập dượt để bảo vệ Trái Đất.

## Trên Game9K

Trong Chip Phóng Tàu có chuyến bay kể về OSIRIS-REx, con tàu mang đất đá của tiểu hành tinh Bennu về Trái Đất năm 2023.
`,
            infobox: {
                'Vị trí': 'Giữa quỹ đạo Sao Hỏa và Sao Mộc',
                'Số tiểu hành tinh rộng hơn 1 km': 'Khoảng 1,1 tới 1,9 triệu (ước tính)',
                'Tổng khối lượng': 'Nhỏ hơn Mặt Trăng',
                'Thiên thể lớn nhất': 'Hành tinh lùn Ceres, bán kính khoảng 476 km',
                'Tuổi': 'Khoảng 4,6 tỉ năm',
            },
        },
        en: {
            title: 'The asteroid belt',
            summary: 'The asteroid belt lies between Mars and Jupiter, home to millions of rocks left over from the birth of the Solar System.',
            body: `Asteroids are lumps of rock or metal that go around the Sun. Most are lopsided and covered in craters, because they are too small for gravity to pull them into a ball.

## Why is there no planet there?

When the Solar System was young, rock and dust were gathering here too. But the strong gravity of nearby [Jupiter](/wiki/space/jupiter) stirred everything up. Pieces smashed into each other and broke instead of sticking together.

The belt is not the wreck of a big planet. Even all together, its rocks weigh less than the Moon.

## Is it as crowded as in films?

No. The belt is enormous, so the rocks are very far apart. Many spacecraft have flown straight through it safely.

## Famous members

- **Ceres** holds about a quarter of the belt’s mass. It is big enough to be round, so it counts as a dwarf planet. Giuseppe Piazzi found it in 1801.
- **Vesta** is the largest asteroid, about 530 km across.
- **Psyche** is rich in metal. A NASA spacecraft of the same name launched in 2023 and should arrive in 2029.

NASA’s **Dawn** spacecraft has orbited both Vesta and Ceres.

## Asteroids near Earth

A few get nudged into our neighbourhood. NASA keeps track of them all the time. Its scientists say an asteroid big enough to cause widespread damage is very unlikely to hit Earth for at least the next 100 years.

In 2022 the DART spacecraft crashed into the little asteroid Dimorphos on purpose, and changed its path. It was a rehearsal for protecting Earth.

## On Game9K

Chip’s Orbit Launch has a mission about OSIRIS-REx, the spacecraft that brought rocks from the asteroid Bennu back to Earth in 2023.
`,
            infobox: {
                'Location': 'Between the orbits of Mars and Jupiter',
                'Asteroids wider than 1 km': 'About 1.1 to 1.9 million (estimate)',
                'Total mass': 'Less than the Moon’s',
                'Largest object': 'Dwarf planet Ceres, about 476 km in radius',
                'Age': 'About 4.6 billion years',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/mars', 'space/jupiter', 'space/pluto', 'space/orbit', 'glossary/orbit'],
    sources: [
        { title: 'NASA NSSDCA · Asteroid Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/asteroidfact.html', accessed: '2026-12-24' },
        { title: 'NASA · Asteroids: Facts', url: 'https://science.nasa.gov/solar-system/asteroids/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Ceres: Facts', url: 'https://science.nasa.gov/dwarf-planets/ceres/facts/', accessed: '2026-12-24' },
        { title: 'NASA · Psyche', url: 'https://science.nasa.gov/mission/psyche/', accessed: '2026-12-24' },
        { title: 'NASA · Basics of Spaceflight, chapter 1: The Solar System', url: 'https://science.nasa.gov/learn/basics-of-space-flight/chapter1-1/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
