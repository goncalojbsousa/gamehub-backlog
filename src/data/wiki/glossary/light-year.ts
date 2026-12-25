import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'light-year',
    text: {
        vi: {
            title: 'Năm ánh sáng',
            summary: 'Năm ánh sáng là quãng đường ánh sáng đi được trong một năm; đây là đơn vị đo khoảng cách, không phải thời gian.',
            body: `Ánh sáng đi khoảng 300.000 km mỗi giây, nhanh nhất trong những gì ta biết. Một năm nó đi được khoảng 9,5 nghìn tỉ km. Khi nhìn một ngôi sao ở xa, ta thấy ánh sáng đã rời nó từ nhiều năm trước.

## Ví dụ

Một ngôi sao cách ta 10 năm ánh sáng. Ánh sáng bạn thấy tối nay đã bắt đầu lên đường từ 10 năm trước.
`,
        },
        en: {
            title: 'Light-year',
            summary: 'A light-year is the distance light travels in one year; it measures distance, not time.',
            body: `Light covers about 300,000 km every second, faster than anything else we know. In a year it travels about 9.5 trillion km. When we look at a faraway star, we see light that left it many years ago.

## Example

A star is 10 light-years away. The light you see tonight set off 10 years ago.
`,
            infobox: { 'Also called': 'light year' },
        },
    },
    related: ['space/light-year', 'glossary/astronomical-unit', 'glossary/exoplanet'],
    sources: [
        { title: 'NASA: Cosmic Distances', url: 'https://science.nasa.gov/solar-system/cosmic-distances/', accessed: '2026-12-24' },
        { title: 'NASA: Universe Glossary', url: 'https://science.nasa.gov/universe/glossary/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
