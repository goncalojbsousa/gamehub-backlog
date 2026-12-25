import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'space',
    slug: 'neptune',
    text: {
        vi: {
            title: 'Sao Hải Vương',
            summary: 'Sao Hải Vương là hành tinh xa Mặt Trời nhất, lạnh, xanh và nhiều gió, được tìm ra nhờ tính toán trước khi có người nhìn thấy.',
            body: `Sao Hải Vương xa tới mức ánh sáng Mặt Trời mất khoảng 4 giờ mới tới nơi. Giữa trưa ở đó chỉ sáng như lúc chạng vạng ở Trái Đất.

## Hành tinh tìm ra bằng bút chì

Các nhà thiên văn thấy [Sao Thiên Vương](/wiki/space/uranus) đi hơi lệch so với tính toán. Nhà toán học Pháp Urbain Le Verrier đoán rằng có một hành tinh khác đang kéo nó, rồi tính ra chỗ cần nhìn. Năm 1846, Johann Galle ở Berlin hướng kính thiên văn về đó và thấy Sao Hải Vương ngay đêm đầu.

Tới năm 2011, hành tinh này mới đi xong một vòng quanh Mặt Trời kể từ ngày được tìm ra.

## Nơi gió mạnh nhất

Gió ở đây thổi hơn 2.000 km mỗi giờ, nhanh nhất trong các hành tinh. Năm 1989, một cơn bão tối màu to bằng cả Trái Đất từng hiện ra. Sau này nó biến mất, rồi các cơn bão khác xuất hiện.

Ảnh cũ thường cho thấy Sao Hải Vương xanh rất đậm, vì màu đã được tăng lên để dễ thấy mây. Ảnh xử lý lại năm 2024 cho thấy nó khá giống màu xanh nhạt của Sao Thiên Vương.

## Triton đi ngược chiều

Triton là mặt trăng lớn nhất của Sao Hải Vương. Nó bay ngược với chiều quay của hành tinh, nên có lẽ từng là một thiên thể riêng bị bắt lại. Bề mặt lạnh khoảng −235 °C, vậy mà Voyager 2 vẫn thấy những cột khí phun cao khoảng 8 km.

**Voyager 2** là tàu duy nhất từng tới đây, ngày 25/8/1989.

## Trên Game9K

- Sao Hải Vương là chặng thứ 9 của Hành trình.
- Chip Phóng Tàu kể vì sao Voyager 2 tới đây sau 12 năm thay vì 30 năm: nhờ [mượn lực hấp dẫn](/wiki/space/gravity-assist).
`,
            infobox: {
                'Cách Mặt Trời trung bình': 'Khoảng 4,5 tỉ km (30,1 AU)',
                'Bán kính trung bình': '24.622 km',
                'Một ngày': 'Khoảng 16,1 giờ',
                'Một năm': 'Khoảng 165 năm Trái Đất',
                'Vệ tinh đã biết': '16 (tính tới ngày 24/12/2026)',
                'Nhiệt độ gần đỉnh mây': 'Khoảng −200 °C',
                'Độ nghiêng trục': '28,32°',
            },
        },
        en: {
            title: 'Neptune',
            summary: 'Neptune is the farthest planet from the Sun: cold, blue and windy, and found by calculation before anyone knowingly saw it.',
            body: `Neptune is so far away that sunlight takes about four hours to get there. Noon on Neptune is only as bright as twilight on Earth.

## The planet found with a pencil

Astronomers noticed that [Uranus](/wiki/space/uranus) was not moving quite as predicted. The French mathematician Urbain Le Verrier guessed that another planet was tugging on it, and worked out where to look. In 1846 Johann Galle in Berlin pointed a telescope there and found Neptune on the first night.

Neptune did not finish its first full trip around the Sun since that discovery until 2011.

## The windiest planet

Winds here blow at more than 2,000 km an hour, the fastest of any planet. In 1989 there was a dark storm as big as Earth. It later vanished, and others have appeared since.

Older pictures often show Neptune in a very deep blue, because the colours were strengthened to bring out the clouds. Images reprocessed in 2024 show it is much closer to the pale blue of Uranus.

## Triton goes the wrong way

Triton is Neptune’s largest moon. It travels against the planet’s spin, so it was probably once a separate world that Neptune captured. Its surface is about −235 °C, yet Voyager 2 saw plumes rising about 8 km high.

**Voyager 2** is the only spacecraft ever to visit, on 25 August 1989.

## On Game9K

- Neptune is stage 9 of the Journey.
- Chip’s Orbit Launch tells how Voyager 2 arrived after 12 years instead of 30, thanks to [gravity assists](/wiki/space/gravity-assist).
`,
            infobox: {
                'Average distance from the Sun': 'About 4.5 billion km (30.1 AU)',
                'Mean radius': '24,622 km',
                'One day': 'About 16.1 hours',
                'One year': 'About 165 Earth years',
                'Known moons': '16 (as of 24 December 2026)',
                'Temperature near the cloud tops': 'About −200 °C',
                'Axial tilt': '28.32°',
            },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/uranus', 'space/pluto', 'space/gravity-assist', 'space/light-year', 'glossary/planet'],
    sources: [
        { title: 'NASA NSSDCA · Neptune Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html', accessed: '2026-12-24' },
        { title: 'NASA · Neptune: Facts', url: 'https://science.nasa.gov/neptune/neptune-facts/', accessed: '2026-12-24' },
        { title: 'NASA · Moons of Neptune', url: 'https://science.nasa.gov/neptune/moons/', accessed: '2026-12-24' },
        { title: 'NASA · Voyager 2', url: 'https://science.nasa.gov/mission/voyager/voyager-2/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
