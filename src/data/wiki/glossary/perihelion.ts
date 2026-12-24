import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'perihelion',
    text: {
        vi: {
            title: 'Cận nhật',
            summary: 'Cận nhật là điểm gần Mặt Trời nhất trên đường bay của một hành tinh.',
            body: `Quỹ đạo của Trái Đất hơi méo chứ không tròn hẳn, nên có lúc gần, có lúc xa Mặt Trời. Trái Đất ở cận nhật vào đầu tháng 1, cách Mặt Trời khoảng 147 triệu km. Mùa nóng hay lạnh chủ yếu do trục Trái Đất nghiêng, không phải do gần hay xa.

## Ví dụ

Đầu tháng 1, Trái Đất gần Mặt Trời nhất mà Hà Nội vẫn lạnh, vì lúc đó nửa bán cầu bắc đang nghiêng ra xa Mặt Trời.
`,
            infobox: { 'Cách gọi khác': 'điểm cận nhật' },
        },
        en: {
            title: 'Perihelion',
            summary: 'Perihelion is the point on a planet’s path where it is closest to the Sun.',
            body: `Earth’s orbit is slightly stretched rather than a perfect circle, so the distance to the Sun changes. Earth reaches perihelion in early January, about 147 million km from the Sun. Our seasons come mostly from the tilt of Earth’s axis, not from being near or far.

## Example

In early January Earth is closest to the Sun, yet Hanoi is cold, because the northern half of the planet is tilted away from the Sun.
`,
        },
    },
    related: ['space/perihelion', 'space/seasons', 'glossary/orbit', 'glossary/astronomical-unit', 'glossary/opposition'],
    sources: [
        { title: 'NASA StarChild: When is Earth closest to the Sun?', url: 'https://starchild.gsfc.nasa.gov/docs/StarChild/questions/question53.html', accessed: '2026-12-24' },
        { title: 'NASA APOD: Welcome to Perihelion', url: 'https://apod.nasa.gov/apod/ap250104.html', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
