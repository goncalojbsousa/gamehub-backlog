import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'climate',
    text: {
        vi: {
            title: 'Khí hậu',
            summary: 'Khí hậu là kiểu thời tiết thường gặp ở một nơi, tính trung bình trong nhiều năm.',
            body: `Thời tiết là chuyện hôm nay nắng hay mưa, còn khí hậu là chuyện nơi đó thường ra sao. Các nhà khoa học thường tính trung bình trong khoảng 30 năm. Khí hậu ảnh hưởng tới cây cối, con vật, nhà cửa và quần áo của người sống ở đó.

## Ví dụ

Hôm nay Đà Lạt có thể nóng, đó là thời tiết. Đà Lạt mát mẻ quanh năm, đó là khí hậu.
`,
        },
        en: {
            title: 'Climate',
            summary: 'Climate is the usual pattern of weather in a place, averaged over many years.',
            body: `Weather is whether it is sunny or raining today; climate is what a place is usually like. Scientists often average about 30 years. Climate shapes the plants, animals, houses and clothes you find there.

## Example

Da Lat may be hot today: that is weather. Da Lat is mild all year round: that is climate.
`,
        },
    },
    gameIds: ['g9k-earth-pin'],
    related: ['glossary/renewable-energy'],
    sources: [
        { title: 'NOAA NCEI: What’s the Difference Between Weather and Climate?', url: 'https://www.ncei.noaa.gov/news/weather-vs-climate', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
