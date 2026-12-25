import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'astronomical-unit',
    text: {
        vi: {
            title: 'Đơn vị thiên văn',
            summary: 'Đơn vị thiên văn, viết tắt là AU, là khoảng cách trung bình từ Trái Đất tới Mặt Trời, khoảng 150 triệu km.',
            body: `Trong không gian, số kilômét dài tới mức khó đọc và khó so sánh. Dùng AU thì gọn hơn nhiều: Trái Đất cách Mặt Trời khoảng 1 AU. Đơn vị này hợp để đo trong Hệ Mặt Trời; tới các ngôi sao khác thì dùng năm ánh sáng.

## Ví dụ

Sao Mộc cách Mặt Trời khoảng 5,2 AU, tức là xa hơn Trái Đất hơn năm lần.
`,
            infobox: { 'Cách gọi khác': 'AU' },
        },
        en: {
            title: 'Astronomical unit',
            summary: 'An astronomical unit, or AU, is the average distance from Earth to the Sun, about 150 million km.',
            body: `Distances in space written in kilometres are so long that they are hard to read and compare. In AU they are short: Earth is about 1 AU from the Sun. The unit works well inside our solar system; for other stars we use light-years.

## Example

Jupiter is about 5.2 AU from the Sun, more than five times as far as Earth.
`,
            infobox: { 'Also called': 'AU' },
        },
    },
    related: ['space/astronomical-unit', 'space/sun', 'glossary/light-year', 'glossary/orbit', 'glossary/perihelion'],
    sources: [
        { title: 'NASA: Cosmic Distances', url: 'https://science.nasa.gov/solar-system/cosmic-distances/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
